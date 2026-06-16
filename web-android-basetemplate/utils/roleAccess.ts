export const getRoleName = (user: any) => {
  return (
    user?.role?.role_name ||
    user?.role_name ||
    user?.role ||
    ''
  );
};

export const canCrud = (user: any) => {
  const role = getRoleName(user);

  return role === 'Supervisor' || role === 'Admin';
};

export const canScore = (user: any) => {
  const role = getRoleName(user);

  return role === 'Supervisor' || role === 'Scorer';
};