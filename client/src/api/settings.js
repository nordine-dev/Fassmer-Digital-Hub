import { api } from './client.js';

export const fetchPublicSettings = async () => (await api.get('/settings/public')).data.settings;
export const fetchSettings = async (signal) => (await api.get('/settings', { signal })).data.settings;
export const saveSettings = async (section, values) => (await api.put(`/settings/${section}`, values)).data.settings;
export const uploadLogo = async (data) => (await api.put('/settings/logo', { data })).data.settings;
export const deleteLogo = async () => (await api.delete('/settings/logo')).data.settings;
/** The version changes with every upload, so browsers never show an old logo. */
export const logoAddress = (version) => `${api.defaults.baseURL}/settings/logo?v=${version}`;
