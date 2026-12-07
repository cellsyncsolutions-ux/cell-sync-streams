import PolicyLayout from "../PolicyLayout";

const mail = (a: string) => <a className="text-primary underline" href={`mailto:${a}`}>{a}</a>;

const TermsEs = () => (
  <PolicyLayout title="Términos de servicio" lastUpdated="6 de mayo de 2026">
    <p>
      Bienvenido a Cell Sync Solutions ("la Compañía", "nosotros" o "nuestro"). Estos Términos de servicio
      ("Términos") rigen su acceso y uso de cellsyncsolutions.com (el "Sitio") y de cualquier producto
      comprado a través de él. Al acceder al Sitio, crear una cuenta o realizar un pedido, usted acepta
      quedar obligado por estos Términos.
    </p>
    <h2>1. Solo para uso en investigación</h2>
    <p>
      Todos los productos vendidos por Cell Sync Solutions se venden estrictamente <strong>para fines de
      investigación y desarrollo de laboratorio in vitro</strong>. Los productos <strong>no</strong> están
      destinados al consumo humano, uso in vivo, ni a aplicaciones alimentarias, farmacéuticas, cosméticas,
      domésticas, agrícolas o veterinarias. Los productos no están aprobados por la Administración de
      Alimentos y Medicamentos de EE. UU. (FDA) y no han sido evaluados en cuanto a seguridad o eficacia en
      humanos ni animales.
    </p>
    <h2>2. Elegibilidad</h2>
    <ul>
      <li>Debe tener al menos 21 años para acceder al Sitio o realizar un pedido.</li>
      <li>Debe ser un investigador calificado, profesional con licencia o representante de una institución de investigación.</li>
      <li>Declara que usará los productos únicamente con fines de investigación lícitos, cumpliendo todas las leyes federales, estatales y locales aplicables.</li>
    </ul>
    <h2>3. Registro de cuenta</h2>
    <p>
      Usted es responsable de mantener la confidencialidad de sus credenciales y de toda la actividad
      realizada en su cuenta. Notifíquenos de inmediato cualquier acceso no autorizado. Podemos suspender o
      cancelar cuentas que infrinjan estos Términos.
    </p>
    <h2>4. Pedidos, precios y pago</h2>
    <ul>
      <li>Todos los precios se indican en dólares estadounidenses y pueden cambiar sin previo aviso.</li>
      <li>Nos reservamos el derecho de rechazar, cancelar o limitar cualquier pedido a nuestra entera discreción, incluso por sospecha de fraude, motivos de cumplimiento o disponibilidad de inventario.</li>
      <li>El pago completo se realiza al finalizar la compra. Los cargos aparecerán en su estado de cuenta con un descriptor indicado durante el pago.</li>
    </ul>
    <h2>5. Puntos de lealtad</h2>
    <p>
      Los puntos de recompensa se obtienen a razón de 20 puntos por cada $1 gastado en compras elegibles
      (después de descuentos y sin incluir envío ni impuestos). Los puntos no tienen valor en efectivo, no
      son transferibles y pueden revocarse en caso de cancelación, reembolso, contracargo o fraude. Los
      puntos vencen 24 meses después de la actividad más reciente de la cuenta.
    </p>
    <h2>6. Usos prohibidos</h2>
    <ul>
      <li>Revender productos a consumidores o para consumo humano o animal.</li>
      <li>Tergiversar el uso previsto de los productos para eludir estos Términos.</li>
      <li>Usar el Sitio para infringir cualquier ley o derecho de terceros.</li>
    </ul>
    <h2>7. Exenciones y limitación de responsabilidad</h2>
    <p>
      El Sitio y todos los productos se ofrecen "TAL CUAL" y "SEGÚN DISPONIBILIDAD", sin garantías de ningún
      tipo, expresas o implícitas. En la máxima medida permitida por la ley, Cell Sync Solutions no será
      responsable de daños indirectos, incidentales, especiales, consecuentes o punitivos, ni de pérdida de
      ganancias o ingresos derivados del uso de los productos o del Sitio. Nuestra responsabilidad total por
      cualquier reclamo no excederá el monto que usted pagó por el producto que dio origen al reclamo.
    </p>
    <h2>8. Indemnización</h2>
    <p>
      Usted acepta indemnizar y eximir de responsabilidad a Cell Sync Solutions, sus directivos, empleados y
      afiliados frente a cualquier reclamo, daño o gasto derivado del uso indebido de los productos, del
      incumplimiento de estos Términos o de la infracción de cualquier ley o derecho de terceros.
    </p>
    <h2>9. Ley aplicable</h2>
    <p>
      Estos Términos se rigen por las leyes de los Estados Unidos y del Estado de Delaware, sin tener en
      cuenta sus principios sobre conflicto de leyes. Cualquier disputa se resolverá mediante arbitraje
      vinculante en Delaware, salvo que cualquiera de las partes podrá solicitar medidas cautelares ante un
      tribunal.
    </p>
    <h2>10. Cambios a estos Términos</h2>
    <p>
      Podemos actualizar estos Términos en cualquier momento. El uso continuado del Sitio después de
      publicados los cambios constituye la aceptación de los Términos revisados.
    </p>
    <h2>11. Contacto</h2>
    <p>¿Preguntas sobre estos Términos? Escriba a {mail("support@cellsyncsolutions.com")}.</p>
    <p className="text-sm text-muted-foreground">Esta traducción se ofrece por conveniencia; en caso de discrepancia prevalece la versión en inglés.</p>
  </PolicyLayout>
);

export default TermsEs;
