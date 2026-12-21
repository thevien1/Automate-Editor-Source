const { ImapFlow } = require('imapflow');
const { simpleParser } = require('mailparser');
export interface MailCodeOptions {
    username: string;
    password: string;
    server?: string;
    fromContains?: string;
    codeType?: string;
    codeLength?: string | number;
    xpath?: string;
    attribute?: string;
    proxy?: string;
    subjectContains?: string;
    bodyContains?: string;
    maxAgeMinutes?: string | number;
    waitSeconds?: string | number;
    mailbox?: string;
}
class MailError extends Error {
    constructor(message: string, public code = 'MAIL_ERROR') { super(message); }
}
const text = (v: any, fallback = '') => typeof v === 'string' ? v : fallback;
function bounded(value: any, fallback: number, min: number, max: number) { const n = value === undefined || value === '' ? fallback : Number(value); if (!Number.isInteger(n) || n < min || n > max)
    throw new MailError('Giới hạn thời gian/độ dài mã không hợp lệ.'); return n; }
export function normalizeMailOptions(input: MailCodeOptions) {
    const username = text(input.username).trim(), rawServer = text(input.server, 'imap.gmail.com').trim();
    if (!username || !text(input.password))
        throw new MailError('Cần nhập Email và mật khẩu ứng dụng.');
    let url: URL;
    try {
        url = new URL(rawServer.includes('://') ? rawServer : 'imaps://' + rawServer);
    }
    catch {
        throw new MailError('Mail server không hợp lệ.');
    }
    if (!['imap:', 'imaps:'].includes(url.protocol) || url.username || url.password || !url.hostname || url.search || url.hash || !['', '/'].includes(url.pathname))
        throw new MailError('Mail server không hợp lệ.');
    const secure = url.protocol !== 'imap:', port = url.port ? Number(url.port) : secure ? 993 : 143;
    if (!Number.isInteger(port) || port < 1 || port > 65535)
        throw new MailError('Cổng mail server không hợp lệ.');
    const host = url.hostname;
    const gmail = /^(imap\.)?gmail\.com$/i.test(host);
    const password = gmail ? input.password.replace(/\s+/g, '') : input.password;
    if (!password)
        throw new MailError('Cần nhập mật khẩu ứng dụng.');
    let proxy = text(input.proxy).trim();
    if (proxy && !proxy.includes('://')) {
        const parts = proxy.split(':');
        if (parts.length === 4)
            proxy = 'http://' + encodeURIComponent(parts[2]) + ':' + encodeURIComponent(parts[3]) + '@' + parts[0] + ':' + parts[1];
        else if (parts.length === 2)
            proxy = 'http://' + proxy;
        else
            throw new MailError('Proxy cần dạng host:port hoặc URL proxy.');
    }
    if (proxy) {
        try {
            const p = new URL(proxy);
            if (!['http:', 'https:', 'socks:', 'socks4:', 'socks4a:', 'socks5:'].includes(p.protocol))
                throw Error();
        }
        catch {
            throw new MailError('Proxy mail không hợp lệ.');
        }
    }
    const codeType = text(input.codeType, 'Number');
    if (!['Number', 'Text', 'Full'].includes(codeType))
        throw new MailError('Code type không hợp lệ.');
    return { username, password, host, port, secure, proxy: proxy || undefined, fromContains: text(input.fromContains).trim(), subjectContains: text(input.subjectContains).trim(), bodyContains: text(input.bodyContains).trim(), codeType, codeLength: codeType === 'Number' ? bounded(input.codeLength, 6, 1, 32) : 6, xpath: text(input.xpath).trim(), attribute: text(input.attribute, 'text').trim(), maxAgeMinutes: bounded(input.maxAgeMinutes, 1440, 1, 10080), waitSeconds: bounded(input.waitSeconds, 30, 0, 120), mailbox: text(input.mailbox, 'INBOX').trim() || 'INBOX' };
}
function cleanNumbers(value: string) { return value.replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, ' ').replace(/https?:\/\/\S+/gi, ' ').replace(/#[\da-f]{6}\b/gi, ' '); }
function candidates(value: string, length: number) { const re = new RegExp('(?<![\\p{L}\\p{N}])\\d{' + length + '}(?![\\p{L}\\p{N}])', 'gu'); return [...new Set(cleanNumbers(value).match(re) || [])]; }
export function extractMailCode(mail: any, options: ReturnType<typeof normalizeMailOptions>): string {
    const subject = text(mail.subject), body = text(mail.text);
    if (options.codeType === 'Full') {
        const content = text(mail.html) || body;
        if (!content.trim())
            throw new MailError('Thư mới nhất không có nội dung.');
        return content;
    }
    if (options.codeType === 'Text') {
        if (!options.xpath)
            throw new MailError('Code type Text cần CODE_XPATH.');
        const { JSDOM } = require('jsdom');
        const dom = new JSDOM(text(mail.html) || '<html><body></body></html>');
        try {
            const doc = dom.window.document, result = doc.evaluate(options.xpath, doc, null, dom.window.XPathResult.ANY_TYPE, null);
            let value = '';
            if (result.resultType === dom.window.XPathResult.STRING_TYPE)
                value = result.stringValue;
            else if (result.resultType === dom.window.XPathResult.NUMBER_TYPE)
                value = String(result.numberValue);
            else if (result.resultType === dom.window.XPathResult.BOOLEAN_TYPE)
                value = String(result.booleanValue);
            else {
                const node = result.iterateNext();
                if (node)
                    value = ['text', 'innerText', 'textContent', ''].includes(options.attribute) ? node.textContent : node.getAttribute?.(options.attribute);
            }
            if (!value?.trim())
                throw new MailError('Không tìm thấy nội dung tại XPath trong thư mới nhất.');
            return value.trim();
        }
        catch (error) {
            if (error instanceof MailError)
                throw error;
            throw new MailError('CODE_XPATH không hợp lệ hoặc không trỏ tới nội dung thư.');
        }
        finally {
            dom.window.close();
        }
    }
    const inSubject = candidates(subject, options.codeLength);
    if (inSubject.length === 1)
        return inSubject[0];
    const inBody = candidates(body, options.codeLength);
    if (inBody.length === 1)
        return inBody[0];
    if (inBody.length > 1 || inSubject.length > 1)
        throw new MailError('Thư mới nhất có nhiều dãy số phù hợp; hãy thu hẹp SUBJECT_CONTAINS/BODY_CONTAINS hoặc dùng XPath.');
    throw new MailError('Thư mới nhất phù hợp không có mã đúng độ dài. Không dùng lại mã của thư cũ.');
}
function senderMatches(mail: any, wanted: string) { if (!wanted)
    return true; const addresses = mail.from?.value || []; return addresses.some((a: any) => wanted.includes('@') ? text(a.address).toLowerCase() === wanted.toLowerCase() : (text(a.address) + ' ' + text(a.name)).toLowerCase().includes(wanted.toLowerCase())); }
function abortable<T>(promise: Promise<T>, signal: AbortSignal): Promise<T> { return new Promise((resolve, reject) => { const abort = () => reject(signal.reason || new MailError('Đã dừng đọc mail.', 'ABORTED')); if (signal.aborted) {
    abort();
    return;
} signal.addEventListener('abort', abort, { once: true }); promise.then(resolve, reject).finally(() => signal.removeEventListener('abort', abort)); }); }
function safeFailure(error: any) { if (error instanceof MailError)
    return error; const code = String(error?.code || ''); if (error?.authenticationFailed || /AUTH|LOGIN|CREDENTIAL/i.test(code))
    return new MailError('IMAP từ chối đăng nhập. Kiểm tra mật khẩu ứng dụng và quyền IMAP.', 'AUTH_FAILED'); if (/CERT|TLS|SSL/i.test(code))
    return new MailError('Không xác minh được kết nối TLS tới mail server.', 'TLS_ERROR'); if (/ENOTFOUND|ECONN|TIMEOUT|ETIMEDOUT|EHOST/i.test(code))
    return new MailError('Không kết nối được mail server. Kiểm tra mạng, cổng TLS và proxy.', 'NETWORK_ERROR'); return new MailError('Không đọc được thư qua IMAP. Kiểm tra tài khoản, server và bộ lọc.', 'IMAP_ERROR'); }
export async function readMailCode(input: MailCodeOptions, dependencies: {
    signal?: AbortSignal;
    createClient?: (config: any) => any;
    now?: () => number;
} = {}) {
    const options = normalizeMailOptions(input), now = dependencies.now || Date.now, controller = new AbortController();
    const external = () => controller.abort(new MailError('Đã dừng đọc mail.', 'ABORTED'));
    dependencies.signal?.addEventListener('abort', external, { once: true });
    if (dependencies.signal?.aborted)
        external();
    const timeout = setTimeout(() => controller.abort(new MailError('Hết thời gian chờ mã phù hợp. Kiểm tra thư mới nhất và bộ lọc.', 'TIMEOUT')), (options.waitSeconds + 20) * 1000);
    timeout.unref?.();
    const config = { host: options.host, port: options.port, secure: options.secure, ...(!options.secure ? { doSTARTTLS: true } : {}), auth: { user: options.username, pass: options.password }, proxy: options.proxy, logger: false, disableAutoIdle: true, connectionTimeout: 15000, greetingTimeout: 10000, socketTimeout: 20000, maxLiteralSize: 3 * 1024 * 1024, maxResponseSize: 4 * 1024 * 1024, tls: { rejectUnauthorized: true } };
    let client: any;
    try {
        client = dependencies.createClient ? dependencies.createClient(config) : new ImapFlow(config);
    }
    catch {
        clearTimeout(timeout);
        dependencies.signal?.removeEventListener('abort', external);
        throw new MailError('Không khởi tạo được kết nối IMAP.');
    }
    client.on('error', () => { });
    const abort = () => { try {
        client.close();
    }
    catch { } };
    controller.signal.addEventListener('abort', abort, { once: true });
    let lock: any;
    try {
        if (controller.signal.aborted)
            throw controller.signal.reason;
        await abortable(Promise.resolve(client.connect()), controller.signal);
        lock = await abortable(Promise.resolve(client.getMailboxLock(options.mailbox, { readOnly: true, acquireTimeout: 10000 })), controller.signal);
        const until = now() + options.waitSeconds * 1000;
        let lastError = new MailError('Không có thư mới phù hợp trong khoảng thời gian đã chọn.');
        do {
            const cutoff = now() - options.maxAgeMinutes * 60000;
            const query: any = { since: new Date(cutoff) };
            if (options.fromContains)
                query.from = options.fromContains;
            if (options.subjectContains)
                query.subject = options.subjectContains;
            if (options.bodyContains)
                query.body = options.bodyContains;
            const ids: any = await abortable(Promise.resolve(client.search(query, { uid: true })), controller.signal);
            for (const uid of (Array.isArray(ids) ? ids : []).slice().sort((a: number, b: number) => b - a).slice(0, 50)) {
                const message: any = await abortable(Promise.resolve(client.fetchOne(uid, { uid: true, internalDate: true, size: true, source: { start: 0, maxLength: 2 * 1024 * 1024 } }, { uid: true })), controller.signal);
                if (!message || !message.source)
                    continue;
                const received = new Date(message.internalDate).getTime();
                if (!Number.isFinite(received) || received < cutoff || received > now() + 300000)
                    continue;
                const mail = await abortable(Promise.resolve(simpleParser(message.source, { skipImageLinks: true, skipTextToHtml: true, maxHtmlLengthToParse: 2 * 1024 * 1024 })), controller.signal);
                if (!senderMatches(mail, options.fromContains))
                    continue;
                if (options.subjectContains && !text(mail.subject).toLowerCase().includes(options.subjectContains.toLowerCase()))
                    continue;
                if (options.bodyContains && !text(mail.text).toLowerCase().includes(options.bodyContains.toLowerCase()))
                    continue;
                if (message.size > 2 * 1024 * 1024) {
                    lastError = new MailError('Thư mới nhất vượt giới hạn 2 MB; không đọc thư cũ thay thế.');
                    break;
                }
                try {
                    return { code: extractMailCode(mail, options), uid: Number(uid), receivedAt: new Date(received).toISOString(), mailbox: options.mailbox };
                }
                catch (error) {
                    lastError = safeFailure(error);
                    break;
                }
            }
            if (now() >= until)
                throw lastError;
            await abortable(new Promise<void>(resolve => setTimeout(resolve, 1500)), controller.signal);
        } while (!controller.signal.aborted);
        throw controller.signal.reason;
    }
    catch (error) {
        if (controller.signal.aborted)
            throw controller.signal.reason;
        throw safeFailure(error);
    }
    finally {
        clearTimeout(timeout);
        dependencies.signal?.removeEventListener('abort', external);
        controller.signal.removeEventListener('abort', abort);
        try {
            lock?.release();
        }
        catch { }
        try {
            client.close();
        }
        catch { }
    }
}
export function registerMailCodeHandlers(ipc: any) {
    const jobs = new Map<string, AbortController>(), watched = new Set<number>();
    ipc.handle('mail:readCode', async (event: any, data: any) => {
        const id = text(data?.requestId);
        if (!/^[a-zA-Z0-9-]{1,80}$/.test(id))
            return { success: false, error: 'Mã yêu cầu đọc mail không hợp lệ.' };
        const owner = event.sender.id, key = owner + ':' + id;
        if (jobs.has(key))
            return { success: false, error: 'Yêu cầu đọc mail đang chạy.' };
        if (!watched.has(owner)) {
            watched.add(owner);
            event.sender.once('destroyed', () => { for (const [k, c] of jobs)
                if (k.startsWith(owner + ':')) {
                    c.abort();
                    jobs.delete(k);
                } watched.delete(owner); });
        }
        const controller = new AbortController();
        jobs.set(key, controller);
        try {
            return { success: true, ...await readMailCode(data.options || {}, { signal: controller.signal }) };
        }
        catch (error) {
            const failure = safeFailure(error);
            return { success: false, error: failure.message, errorCode: failure.code };
        }
        finally {
            jobs.delete(key);
        }
    });
    ipc.handle('mail:cancel', (event: any, id: any) => { jobs.get(event.sender.id + ':' + text(id))?.abort(); return true; });
    return () => { for (const controller of jobs.values())
        controller.abort(); jobs.clear(); };
}
