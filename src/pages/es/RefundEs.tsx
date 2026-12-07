import PolicyLayout from "../PolicyLayout";

const mail = (a: string) => <a className="text-primary underline" href={`mailto:${a}`}>{a}</a>;

const RefundEs = () => (
  <PolicyLayout title="Política de reembolsos y devoluciones" lastUpdated="6 de mayo de 2026">
    <p>
      Debido a que nuestros productos son compuestos de investigación sensibles a la temperatura, seguimos
      una política estricta para proteger la calidad y evitar la contaminación. Lea esta política con
      atención antes de realizar un pedido.
    </p>
    <h2>1. Cancelación de pedidos</h2>
    <ul>
      <li>Los pedidos pueden cancelarse <strong>antes</strong> de su envío con reembolso total. Cancele desde su cuenta o escribiendo a soporte.</li>
      <li>Una vez enviado, el pedido ya no puede cancelarse; siga el proceso de devolución descrito abajo.</li>
      <li>Si canjeó puntos en un pedido cancelado, los puntos se devuelven automáticamente a su saldo.</li>
    </ul>
    <h2>2. Artículos dañados, defectuosos o incorrectos</h2>
    <p>
      Respaldamos cada envío. Si su pedido llega dañado, defectuoso o incorrecto, puede recibir un reemplazo
      gratuito o un reembolso total. Para calificar:
    </p>
    <ul>
      <li>Notifíquenos dentro de los <strong>3 días hábiles</strong> posteriores a la entrega en {mail("support@cellsyncsolutions.com")}.</li>
      <li>Incluya su número de pedido, una descripción del problema y fotos claras del producto, el empaque y la etiqueta de envío.</li>
      <li>No deseche el producto ni el empaque hasta que se resuelva su reclamo.</li>
    </ul>
    <h2>3. Devolución de productos sin abrir</h2>
    <ul>
      <li>Para artículos no defectuosos, se pueden aceptar devoluciones dentro de los <strong>7 días</strong> posteriores a la entrega si el producto está sin abrir, en su empaque original y se almacenó según la etiqueta.</li>
      <li>El envío de la devolución corre por cuenta del cliente y debe hacerse con un transportista con seguimiento y seguro.</li>
      <li>Las devoluciones aprobadas tienen un cargo de reposición del 15 %. Los reembolsos se emiten al método de pago original dentro de 5 a 10 días hábiles tras la recepción e inspección.</li>
    </ul>
    <h2>4. Artículos no retornables</h2>
    <p>Los siguientes <strong>no</strong> son elegibles para devolución ni reembolso:</p>
    <ul>
      <li>Productos abiertos o usados.</li>
      <li>Productos almacenados incorrectamente después de la entrega (p. ej., sin refrigerar según la etiqueta).</li>
      <li>Productos comprados más de 7 días antes de la solicitud de devolución.</li>
      <li>Artículos en oferta, liquidación o venta final.</li>
      <li>Artículos personalizados o de pedido especial.</li>
    </ul>
    <h2>5. Solicitudes de reembolso después de la entrega</h2>
    <p>
      Los pedidos elegibles muestran un botón "Solicitar reembolso" en su cuenta. Al enviar una solicitud se
      abre un caso que nuestro equipo revisa en un plazo de 2 días hábiles. Los reembolsos aprobados se
      emiten al método de pago original; los puntos canjeados se devuelven a su saldo y se retiran los
      puntos ganados en el pedido original.
    </p>
    <h2>6. Paquetes perdidos o robados</h2>
    <p>
      Todos los pedidos se envían con seguimiento. Una vez que el transportista marca el paquete como
      entregado, no somos responsables por robo o pérdida. Le ayudaremos con reclamos ante el transportista
      cuando sea posible. Recomendamos enviar a una dirección segura.
    </p>
    <h2>7. Contracargos</h2>
    <p>
      Hacemos todo lo posible por resolver los problemas directamente. Presentar un contracargo sin
      contactarnos primero puede resultar en la suspensión de la cuenta y la pérdida de los puntos de
      lealtad. Respondemos a todos los contracargos con la documentación completa del pedido.
    </p>
    <h2>8. Contacto</h2>
    <p>Preguntas sobre reembolsos: {mail("support@cellsyncsolutions.com")}. Incluya su número de pedido.</p>
    <p className="text-sm text-muted-foreground">Esta traducción se ofrece por conveniencia; en caso de discrepancia prevalece la versión en inglés.</p>
  </PolicyLayout>
);

export default RefundEs;
