import PolicyLayout from "../PolicyLayout";

const mail = (a: string) => <a className="text-primary underline" href={`mailto:${a}`}>{a}</a>;

const ComplianceEs = () => (
  <PolicyLayout title="Cumplimiento" lastUpdated="18 de agosto de 2026">
    <p>
      Cell Sync Solutions opera con un estricto marco de cumplimiento diseñado para garantizar que cada
      producto se venda únicamente para uso legítimo de investigación y laboratorio. Esta página describe
      las normas, restricciones y obligaciones que rigen nuestro catálogo, a nuestros clientes y cada pedido
      realizado en nuestra plataforma.
    </p>
    <h2>1. Solo para uso en investigación</h2>
    <p>
      Todos los productos de este sitio se venden estrictamente para <strong>investigación y desarrollo de
      laboratorio in vitro</strong>. Están destinados exclusivamente a investigadores calificados,
      laboratorios e instituciones que realizan investigaciones científicas controladas.
    </p>
    <p>
      Nuestros productos <strong>no</strong> están destinados al consumo o la administración en humanos o
      animales, ni al diagnóstico, tratamiento, prevención o mitigación de ninguna enfermedad o afección. No
      son alimentos, medicamentos, cosméticos, suplementos dietéticos ni dispositivos médicos. No han sido
      evaluados por la FDA de EE. UU. en cuanto a seguridad o eficacia en humanos ni animales.
    </p>
    <h2>2. Usos prohibidos</h2>
    <p>
      Al usar este sitio y comprar nuestros productos, usted confirma que no los usará para ningún fin
      prohibido, incluidos, entre otros:
    </p>
    <ul>
      <li>Consumo humano, administración o autoexperimentación.</li>
      <li>Diagnóstico, tratamiento o prevención veterinaria de enfermedades.</li>
      <li>Fabricación de alimentos, medicamentos, cosméticos o suplementos para uso humano o animal.</li>
      <li>Reventa, redistribución o reempaque para consumidores o uso final sin licencia.</li>
      <li>Cualquier uso que infrinja leyes federales, estatales, locales o internacionales.</li>
    </ul>
    <p>
      Nos reservamos el derecho de cancelar cualquier pedido, suspender cualquier cuenta o negar el servicio
      futuro si sospechamos que un producto se compra con un fin prohibido o ilícito.
    </p>
    <h2>3. Compradores calificados</h2>
    <p>Para realizar un pedido, usted debe:</p>
    <ul>
      <li>Tener al menos 21 años.</li>
      <li>Representar a una entidad de investigación, laboratorio, institución educativa u organización profesional con licencia legítima.</li>
      <li>Tener la autoridad legal y la competencia técnica para manejar compuestos de investigación de forma segura.</li>
      <li>Aceptar usar cada producto solo para fines de investigación lícitos y controlados.</li>
    </ul>
    <p>
      Podemos solicitar verificación institucional o profesional antes de procesar un pedido. No proporcionar
      documentación satisfactoria puede resultar en la cancelación del pedido.
    </p>
    <h2>4. Clasificación de productos</h2>
    <p>
      Los productos vendidos por Cell Sync Solutions se clasifican como materiales de referencia para
      investigación y suministros químicos. No son productos farmacéuticos terminados, terapias aprobadas ni
      ingredientes de preparación magistral para uso clínico.
    </p>
    <p>
      Las etiquetas, descripciones y certificados de análisis se proporcionan solo como referencia de
      investigación y no constituyen instrucciones de uso, orientación de dosificación ni consejo médico.
    </p>
    <h2>5. Pruebas y calidad</h2>
    <p>
      Trabajamos con socios de fabricación que siguen protocolos documentados de control de calidad. Cada
      lote se analiza en cuanto a identidad y pureza mediante métodos como cromatografía líquida de alta
      resolución en fase reversa (HPLC) y espectrometría de masas (MS), cuando corresponde.
    </p>
    <p>
      Las especificaciones, incluidos los porcentajes de pureza, se informan por lote mediante el Certificado
      de Análisis (COA) correspondiente. Los resultados están vinculados a un número de lote específico y no
      son una garantía general para lotes futuros.
    </p>
    <h2>6. Documentación COA</h2>
    <p>
      Hay un Certificado de Análisis disponible para cada lote de producto, al que se puede acceder desde la
      página del producto o contactando a nuestro equipo de soporte. Los COA se proporcionan solo para
      verificación y trazabilidad de la investigación.
    </p>
    <p>
      Si un COA falta, no es claro o requiere aclaración adicional, contáctenos directamente y le ayudaremos
      con la solicitud oportunamente.
    </p>
    <h2>7. Restricciones de envío</h2>
    <p>
      Enviamos productos de investigación conforme a las normas de envío aplicables a sustancias químicas de
      laboratorio. Los artículos se empacan en materiales con control de temperatura para preservar su
      estabilidad durante el transporte.
    </p>
    <p>
      Actualmente enviamos dentro de los Estados Unidos. No enviamos a direcciones donde la recepción o el
      uso de estos materiales infrinja leyes locales, estatales o federales. Nos reservamos el derecho de
      rechazar o redirigir envíos por motivos de cumplimiento, transportista o destino.
    </p>
    <h2>8. Declaración del cliente</h2>
    <p>Al finalizar la compra, cada cliente debe reconocer y confirmar que:</p>
    <ul>
      <li>Los productos se compran solo para fines legítimos de investigación y laboratorio.</li>
      <li>Los productos no están destinados al uso, consumo o administración en humanos o animales.</li>
      <li>El comprador ha leído, entendido y acepta los Términos de servicio, la Política de privacidad y esta página de Cumplimiento.</li>
      <li>La compra y el uso previsto cumplen todas las leyes y normas aplicables.</li>
    </ul>
    <p>
      Los pedidos no pueden completarse sin esta declaración. Cualquier declaración falsa o engañosa puede
      resultar en la cancelación, la suspensión de la cuenta y la pérdida de los puntos de lealtad.
    </p>
    <h2>9. Denuncia de uso no autorizado</h2>
    <p>
      Si tiene conocimiento de alguna persona, sitio web o entidad que ofrezca o use nuestros productos con
      fines no autorizados, ilícitos o ajenos a la investigación, infórmelo de inmediato a nuestro equipo de
      cumplimiento.
    </p>
    <p>
      Las denuncias pueden enviarse por correo a {mail("compliance@cellsyncsolutions.com")}. Revisamos todas
      las denuncias de forma confidencial y tomamos las medidas adecuadas cuando corresponde.
    </p>
    <h2>10. Contacto de cumplimiento</h2>
    <p>
      Para preguntas de cumplimiento, solicitudes de documentación o asuntos de verificación de cuenta,
      contáctenos:
    </p>
    <ul>
      <li>Correo: {mail("compliance@cellsyncsolutions.com")}</li>
      <li>Horario: lunes a viernes, 9:00 a. m. – 5:00 p. m. (CST)</li>
    </ul>
    <p>Procuramos responder a todas las consultas de cumplimiento en uno a dos días hábiles.</p>
    <p className="text-sm text-muted-foreground">Esta traducción se ofrece por conveniencia; en caso de discrepancia prevalece la versión en inglés.</p>
  </PolicyLayout>
);

export default ComplianceEs;
