/** A name for a policy in lists, even when only a few details are saved. */
export const titleOf = ({ holder, about, number, mobile, insurer }) => holder || about || number || mobile || insurer || 'No name yet';
