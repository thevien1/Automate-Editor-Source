import {SOFTWARE_API_BASE} from './softwareProduct';
export async function checkSoftwareCode(softwareCode:string) {
  try {
    const response=await fetch(SOFTWARE_API_BASE+'/check-code',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({softwareCode}),signal:AbortSignal.timeout(15000)});
    const body:any=await response.json();
    return {valid:response.status===200 && body.valid===true,error:response.status===401?'API kiểm tra Code yêu cầu đăng nhập; chưa thể xác nhận Code từ Desktop.':body.message || 'Code không tồn tại hoặc phần mềm chưa hoạt động.'};
  } catch {return {valid:false,error:'Không thể kiểm tra Code với máy chủ. Vui lòng kiểm tra kết nối.'};}
}
