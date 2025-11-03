export const getRiskColor = (risk: string) => {
  switch (risk) {
    case 'alto':
      return '#ef4444';
    case 'medio':
      return '#eab308';
    case 'bajo':
      return '#22c55e';
    default:
      return '#6b7280';
  }
};

export const getRiskText = (risk: string) => {
  switch (risk) {
    case 'alto':
      return 'Riesgo alto';
    case 'medio':
      return 'Riesgo medio';
    case 'bajo':
      return 'Riesgo bajo';
    default:
      return 'Sin datos';
  }
};