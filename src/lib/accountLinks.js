import { pages } from '../data/pages';

export const ACCOUNT = '/my-policies';

/** Links to the account appear only while it is switched on. */
export const openLinks = (links) => links.filter(({ to }) => to !== ACCOUNT || pages.account.on);
