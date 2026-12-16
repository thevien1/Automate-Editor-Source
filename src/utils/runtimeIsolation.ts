import {ProjectData, ProjectRuntimeConfig} from '../types/gscript';
export function runtimeConfigKey(project: ProjectData | null): string {
  if (!project) return '';
  if (project.isPackaged) {
    const manifest=(project as any).manifest || {};
    return 'packaged-runtime:'+JSON.stringify([manifest.software_code || '',manifest.app_id || project.info?.id || project.packagePath || '',project.info?.name || '']);
  }
  return project.folderPath || project.info?.id || project.info?.name || '';
}
export function packagedRuntimeDefaults(config: ProjectRuntimeConfig | null | undefined): ProjectRuntimeConfig {
  return {...config, selectedProfileIds:[]};
}
export function runtimeMode(search: string, packaged=false): boolean {
  const params=new URLSearchParams(search);
  return packaged || params.get('mode')==='runtime' || Boolean(params.get('package'));
}
