const RegistroClinico = require('./RegistroClinico');

// Datos digitalizados hasta ahora (ya en orden cronológico por mascota).
function cargarDatos() {
  const r = new RegistroClinico();
  const at = (fecha, motivo, veterinario, costo) => ({ fecha, motivo, veterinario, costo });

  r.registrarAtencion('Lola', at('02/02', 'Vacunación anual', 'Dra. Ríos', 85000));
  r.registrarAtencion('Lola', at('15/03', 'Control de peso', 'Dr. Gómez', 40000));
  r.registrarAtencion('Lola', at('20/05', 'Limpieza dental', 'Dra. Ríos', 150000));

  r.registrarAtencion('Toby', at('10/01', 'Consulta por cojera', 'Dr. Gómez', 60000));
  r.registrarAtencion('Toby', at('12/01', 'Radiografía de pata', 'Dr. Gómez', 120000));
  r.registrarAtencion('Toby', at('05/04', 'Vacunación anual', 'Dra. Ríos', 85000));

  r.registrarAtencion('Mía', at('18/02', 'Esterilización', 'Dra. Ríos', 280000));
  r.registrarAtencion('Mía', at('25/02', 'Control posquirúrgico', 'Dra. Ríos', 0));
  return r;
}

module.exports = { cargarDatos };
