/**
 * 身份常量：插件 id、API 前缀、数据根目录名、UI 入口（无脉络膜症 · 小脉络宝 ChmPal · R3 #12）。
 * `PLUGIN_ID` 必须与 cordis.patch.yml 的 insert id 一致（choroideremia-main）。
 * `API_PREFIX` 必须为包名 slug（choroideremia-workbench）子串，保证路由同源不碰撞。
 */
export const PLUGIN_ID = 'choroideremia-main'
export const PACKAGE_NAME = '@xyb-community/choroideremia-workbench'
export const API_PREFIX = 'choroideremia'
export const HOME_DIR = 'choroideremia'
export const DB_FILE = 'choroideremia_workbench.sqlite'
export const UI_ENTRY = 'index.html'
export const DEV_PORT = 7866
