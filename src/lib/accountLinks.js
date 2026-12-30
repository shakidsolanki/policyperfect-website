import { pages } from '../data/pages.js';

export const ACCOUNT = '/my-policies';

/** The function on AWS that sends the codes. Its code is in the folder account-api. */
export const ACCOUNT_API = import.meta.env.DEV ? 'http://127.0.0.1:5195' : __ACCOUNT_API__;

/** Links to the account appear only while it is switched on. */
export const openLinks = (links) => links.filter(({ to }) => to !== ACCOUNT || pages.account.on);
