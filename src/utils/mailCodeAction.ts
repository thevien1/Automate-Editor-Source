export async function runMailCodeAction(vars: Record<string, any>, outputName: string, get: (key: string, fallback?: string) => string, stopped: () => boolean, api: any = (window as any).electronAPI) {
    const name = outputName || 'otp', key = name.startsWith('$') ? name : '$' + name, plain = key.slice(1);
    vars[key] = '';
    vars[plain] = '';
    if (!api?.readMailCode)
        throw Error('Cần cập nhật Editor/Runtime để đọc IMAP thật.');
    if (stopped())
        throw Error('Đã dừng đọc mail.');
    const requestId = crypto.randomUUID();
    const options = { username: get('USERNAME', ''), password: get('PASSWORD', ''), server: get('MAIL_SERVER', 'imap.gmail.com'), fromContains: get('FROM_CONTAINS', ''), codeType: get('CODE_TYPE', 'Number'), codeLength: get('CODE_LEN', '6'), xpath: get('CODE_XPATH', ''), attribute: get('CODE_ATTR', 'text'), proxy: get('PROXY', ''), subjectContains: get('SUBJECT_CONTAINS', ''), bodyContains: get('BODY_CONTAINS', ''), maxAgeMinutes: get('MAX_AGE_MINUTES', '1440'), waitSeconds: get('WAIT_SECONDS', '30'), mailbox: get('MAILBOX', 'INBOX') };
    let cancelled = false;
    const timer = setInterval(() => { if (stopped() && !cancelled) {
        cancelled = true;
        void Promise.resolve(api.cancelMailCode?.(requestId)).catch(() => { });
    } }, 150);
    try {
        const result = await api.readMailCode({ requestId, options });
        if (stopped() || cancelled)
            throw Error('Đã dừng đọc mail.');
        if (!result?.success || typeof result.code !== 'string' || !result.code)
            throw Error(result?.error || 'IMAP không trả về mã hợp lệ.');
        vars[key] = result.code;
        vars[plain] = result.code;
        return result;
    }
    finally {
        clearInterval(timer);
    }
}
