export const ROLES = ['admin', 'responsable', 'pharmacien', 'caissier', 'magasinier', 'auditeur'];

const PERMISSIONS = {
  'utilisateurs:lire': ['admin', 'responsable'],
};

export const peut = (role, permission) => PERMISSIONS[permission]?.includes(role) ?? false;
