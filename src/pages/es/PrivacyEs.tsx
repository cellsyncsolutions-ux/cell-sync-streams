import PolicyLayout from "../PolicyLayout";

const mail = (a: string) => <a className="text-primary underline" href={`mailto:${a}`}>{a}</a>;

const PrivacyEs = () => (
  <PolicyLayout title="Política de privacidad" lastUpdated="26 de diciembre de 2026">
    <p>
      Esta Política de privacidad describe cómo Cell Sync Solutions ("nosotros" o "nuestro") recopila, usa
      y protege la información cuando usted visita cellsyncsolutions.com o realiza un pedido.
    </p>
    <h2>1. Información que recopilamos</h2>
    <ul>
      <li><strong>Información de la cuenta:</strong> nombre, correo electrónico, contraseña (cifrada).</li>
      <li><strong>Información de pedidos y envío:</strong> dirección de envío, historial de pedidos, saldo de puntos.</li>
      <li><strong>Información de pago:</strong> procesada por nuestro procesador de pagos compatible con PCI; <strong>no</strong> almacenamos números completos de tarjeta en nuestros servidores.</li>
      <li><strong>Información de uso:</strong> dirección IP, tipo de navegador, páginas visitadas, URL de referencia y datos similares recopilados mediante cookies y registros estándar del servidor.</li>
    </ul>
    <h2>2. Cómo usamos la información</h2>
    <ul>
      <li>Para procesar pedidos, enviar productos y brindar atención al cliente.</li>
      <li>Para operar el programa de puntos de lealtad y administrar su cuenta.</li>
      <li>Para detectar, prevenir e investigar fraude, abuso o infracciones de nuestros Términos.</li>
      <li>Para enviar correos transaccionales (confirmaciones de pedido, actualizaciones de envío, avisos de cuenta).</li>
      <li>Con su consentimiento, para enviar comunicaciones de marketing de las que puede darse de baja en cualquier momento.</li>
      <li>Para cumplir obligaciones legales y responder a solicitudes lícitas.</li>
    </ul>
    <h2>3. Divulgación de información</h2>
    <p>No vendemos su información personal. Solo compartimos información con:</p>
    <ul>
      <li>Proveedores de servicios que nos ayudan a operar (procesador de pagos, transportistas, alojamiento, correo electrónico).</li>
      <li>Autoridades policiales o reguladoras cuando la ley lo exija.</li>
      <li>Una entidad sucesora en caso de fusión, adquisición o venta de activos.</li>
    </ul>
    <h2>4. Cookies</h2>
    <p>
      Usamos cookies y tecnologías similares para funciones esenciales del sitio (sesión, carrito), análisis
      y prevención de fraude. Puede desactivar las cookies en su navegador, pero algunas partes del Sitio
      podrían no funcionar correctamente.
    </p>
    <h3>Opciones de cookies y publicidad</h3>
    <p>
      La Configuración de cookies está disponible en todas las páginas. Solicitamos opciones
      separadas de análisis y publicidad en la UE/EEE, Reino Unido, Suiza, Canadá y cuando no
      podemos determinar su ubicación. En otros lugares, la medición opcional puede funcionar
      salvo que la rechace. El rechazo o la señal Global Privacy Control de su navegador prevalece
      sobre la aceptación y la ubicación. Lovable sigue contando visitas, rendimiento y errores
      de forma anónima; el consentimiento controla clics e interacciones opcionales, no las
      funciones esenciales de alojamiento o de su cuenta.
    </p>
    <p>
      La medición publicitaria de Meta (Facebook e Instagram) permanece desactivada mientras
      verificamos las restricciones de la fuente de datos. Si habilitamos la medición permitida,
      su permiso publicitario controlará las cookies y el envío a Meta de información permitida
      del navegador, páginas y eventos para medir resultados, optimizar publicidad y remarketing.
      No habilitamos la identificación de clientes ni compartimos su correo, teléfono o dirección
      de envío mediante esta configuración. No se debe enviar información sensible o prohibida,
      incluso con consentimiento.
    </p>
    <p>
      Guardamos en su dispositivo sus opciones separadas, la fecha y la versión del aviso,
      conservando la aceptación anterior cuando retira su permiso. La aceptación dura hasta
      365 días; después de 183 días volvemos a solicitar el rechazo, sin activar automáticamente
      el seguimiento. Puede retirar su permiso en Configuración de cookies en cualquier momento;
      los cambios también se aplican en otras pestañas abiertas. El permiso publicitario es
      independiente de la suscripción opcional a correos de recordatorio del carrito.
    </p>
    <h3>Informes de errores</h3>
    <p>
      Usamos Sentry para diagnosticar errores del navegador, respetando su opción de análisis y
      los requisitos regionales de consentimiento. Los informes incluyen el tipo de error,
      ubicaciones técnicas y una ruta generalizada. Eliminamos datos de clientes, mensajes
      arbitrarios de error, parámetros de URL, contenido de formularios y registros de
      interacciones antes del envío; la grabación de sesiones y el seguimiento de rendimiento
      están desactivados. Los informes se envían directamente a Sentry. Consulte la{" "}
      <a className="text-primary underline" href="https://sentry.io/privacy/" target="_blank" rel="noopener noreferrer">política de privacidad de Sentry</a>.
    </p>
    <h2>5. Conservación de datos</h2>
    <p>
      Conservamos los datos de cuenta y pedidos mientras su cuenta esté activa y según sea necesario para
      cumplir obligaciones fiscales, contables y legales (normalmente 7 años para registros de transacciones).
    </p>
    <h2>6. Seguridad</h2>
    <p>
      Usamos medidas de protección estándar de la industria, incluido cifrado en tránsito (TLS), cifrado en
      reposo, controles de acceso por función y seguridad a nivel de fila en todos los datos de clientes.
      Ningún sistema es 100 % seguro; no podemos garantizar una seguridad absoluta.
    </p>
    <h2>7. Sus derechos</h2>
    <p>
      Según su jurisdicción, puede tener derecho a acceder, corregir, eliminar o exportar sus datos
      personales, y a oponerse a ciertos tratamientos. Para ejercer estos derechos, escriba a{" "}
      {mail("privacy@cellsyncsolutions.com")}.
    </p>
    <h2>8. Menores</h2>
    <p>El Sitio no está dirigido a menores de 21 años. No recopilamos conscientemente información de menores.</p>
    <h2>9. Usuarios internacionales</h2>
    <p>
      El Sitio se opera desde los Estados Unidos. Al usar el Sitio, usted acepta la transferencia y el
      tratamiento de su información en EE. UU.
    </p>
    <h2>10. Cambios</h2>
    <p>
      Podemos actualizar esta Política de privacidad periódicamente. La fecha de "Última actualización"
      indica la revisión más reciente.
    </p>
    <h2>11. Contacto</h2>
    <p>Preguntas sobre privacidad: {mail("privacy@cellsyncsolutions.com")}.</p>
    <p className="text-sm text-muted-foreground">Esta traducción se ofrece por conveniencia; en caso de discrepancia prevalece la versión en inglés.</p>
  </PolicyLayout>
);

export default PrivacyEs;
