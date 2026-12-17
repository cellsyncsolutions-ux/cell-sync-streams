import { Link } from "react-router-dom";
import PolicyLayout from "../PolicyLayout";

const ShippingEs = () => (
  <PolicyLayout title="Política de envíos" lastUpdated="17 de diciembre de 2026">
    <p>
      Esta política explica los destinos de envío, los servicios disponibles de USPS, los plazos de
      procesamiento, el seguimiento y qué hacer si surge un problema con un envío.
    </p>

    <h2>1. Destinos de envío</h2>
    <ul>
      <li>Actualmente solo realizamos envíos dentro de Estados Unidos.</li>
      <li>No enviamos a direcciones donde recibir o usar estos materiales infrinja leyes locales, estatales o federales.</li>
      <li>Podemos rechazar o redirigir un envío por restricciones de cumplimiento, del transportista o del destino.</li>
      <li>Proporcione una dirección de entrega completa, correcta y segura antes de enviar un pedido.</li>
    </ul>

    <h2>2. Procesamiento del pedido</h2>
    <p>
      Los artículos en existencia salen de nuestras instalaciones en EE. UU. dentro de <strong>24 horas o el siguiente día hábil</strong>.
      Los plazos estimados de transporte comienzan después del envío y son independientes del tiempo de procesamiento.
    </p>
    <p>
      Los productos marcados como Próximamente o no disponibles no se pueden comprar actualmente. Cualquier
      demora por inventario, revisión de cumplimiento o un problema con la dirección puede afectar la fecha de despacho.
    </p>

    <h2>3. Opciones de envío con USPS</h2>
    <ul>
      <li><strong>USPS Ground Advantage:</strong> estimado de 2 a 5 días hábiles.</li>
      <li><strong>USPS Priority Mail:</strong> estimado de 1 a 3 días hábiles.</li>
      <li><strong>USPS Priority Mail Express:</strong> 1 a 2 días, garantizado.</li>
    </ul>
    <p>
      Salvo cualquier garantía incluida expresamente con Priority Mail Express, los plazos de entrega son
      estimados y no están garantizados. El clima, los días festivos, las interrupciones del transportista
      y una dirección incorrecta pueden retrasar la entrega.
    </p>

    <h2>4. Costos de envío y envío gratis</h2>
    <ul>
      <li>Los precios de envío se calculan al pagar según el código postal de destino.</li>
      <li>USPS Ground Advantage es gratis cuando el total de productos es de <strong>$200 o más después de descuentos y puntos canjeados</strong>.</li>
      <li>Cuando Ground Advantage es gratis, Priority Mail y Priority Mail Express siguen disponibles a sus precios cotizados.</li>
      <li>El servicio seleccionado y el cargo de envío aparecen en el resumen del pedido.</li>
    </ul>

    <h2>5. Seguimiento del pedido</h2>
    <p>
      Todos los pedidos incluyen seguimiento. Cuando marcamos su pedido como enviado, le mandamos un correo
      con el enlace de seguimiento. También puede consultar los datos disponibles en el <Link className="text-primary underline" to="/account">historial de pedidos de su cuenta</Link>.
    </p>

    <h2>6. Cambios de dirección y problemas de entrega</h2>
    <ul>
      <li>Escríbanos de inmediato si su dirección es incorrecta. Incluya su número de pedido y la dirección corregida. No podemos garantizar cambios después de enviar el pedido, y no son posibles después del despacho.</li>
      <li>Si un paquete se retrasa, consulte primero el seguimiento del transportista y luego contáctenos si deja de actualizarse o el paquete no llega.</li>
      <li>Para artículos dañados, defectuosos o incorrectos, avísenos dentro de los <strong>3 días hábiles posteriores a la entrega</strong> e incluya su número de pedido y fotos claras del producto, el empaque y la etiqueta de envío.</li>
      <li>Cuando el transportista marca un paquete como entregado, no somos responsables por robo o pérdida. Le ayudaremos con reclamos ante el transportista cuando sea posible.</li>
    </ul>
    <p>
      Consulte nuestra <Link className="text-primary underline" to="/refund-policy">Política de reembolsos y devoluciones</Link> para conocer todos los términos sobre daños, devoluciones, reembolsos y paquetes perdidos.
    </p>

    <h2>7. Solo para investigación</h2>
    <p>
      Todos los productos se suministran exclusivamente para investigación de laboratorio. No son para uso,
      consumo ni administración humana o veterinaria. No podemos ofrecer indicaciones de uso, dosificación o administración.
    </p>

    <h2>8. Contacto</h2>
    <p>
      Preguntas sobre envíos: <a className="text-primary underline" href="mailto:support@cellsyncsolutions.com">support@cellsyncsolutions.com</a>. Incluya su número de pedido cuando lo tenga.
    </p>
    <p className="text-sm text-muted-foreground">Esta traducción se ofrece por conveniencia; en caso de discrepancia prevalece la versión en inglés.</p>
  </PolicyLayout>
);

export default ShippingEs;
