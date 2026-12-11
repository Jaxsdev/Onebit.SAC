export const categories = ['Software a medida', 'Comercio electrónico', 'CRM y ERP', 'Automatización', 'IA integrada', 'Integraciones'] as const;

export const services = [
  { id: 'software', title: 'Software a medida', detail: 'Desarrollamos aplicaciones web, portales y herramientas internas alrededor de tu operación. Definimos qué debe resolver la primera versión y cómo podrá crecer.', examples: 'Portales de clientes, paneles operativos, aplicaciones internas' },
  { id: 'ecommerce', title: 'Tiendas virtuales', detail: 'Diseñamos tiendas en las que el catálogo, los pagos y el seguimiento de pedidos funcionan como un mismo proceso. Podemos conectar inventario, envío y atención al cliente.', examples: 'Catálogo, pedidos, pagos, integraciones de entrega' },
  { id: 'gestion', title: 'Sistemas de gestión, CRM y ERP', detail: 'Centralizamos información que hoy vive en hojas de cálculo o herramientas separadas. Diseñamos flujos para ventas, inventario, compras y reportes según el alcance de tu empresa.', examples: 'Pipeline comercial, stock, compras, tableros de gestión' },
  { id: 'automatizacion', title: 'Automatización de procesos', detail: 'Conectamos las tareas repetitivas entre equipos y aplicaciones. Acordamos qué se automatiza, qué requiere aprobación y cómo manejar las excepciones.', examples: 'Seguimiento de pedidos, notificaciones, conciliación de datos' },
  { id: 'ia', title: 'Inteligencia artificial integrada', detail: 'Incorporamos IA cuando resuelve una tarea concreta: consultar documentación, clasificar solicitudes o preparar respuestas. Definimos qué fuentes puede usar y cuándo debe intervenir una persona.', examples: 'Asistentes internos, clasificación, extracción de documentos' },
  { id: 'integraciones', title: 'Integraciones y APIs', detail: 'Hacemos que tus sistemas compartan información sin depender de una doble carga manual. Definimos qué sistema manda en cada dato y cómo revisar una sincronización que falla.', examples: 'Pagos, inventario, marketplaces, plataformas de atención' },
] as const;

export interface Project {
  id?: number;
  slug: string;
  title: string;
  category: string;
  summary: string;
  challenge: string;
  solution: string;
  outcome: string;
  technologies: string;
  imageAlt: string;
  imageUrl?: string;
  state: 'draft' | 'published';
  concept?: boolean;
  visual?: 'stock' | 'store' | 'ai';
  updated?: string;
}

export const examples: Project[] = [
  { slug: 'concepto-inventario', title: 'Control de inventario', category: 'CRM y ERP', summary: 'Recepción, movimientos y alertas de stock desde una sola pantalla.', challenge: 'Un negocio con varios puntos de venta necesita saber cuánto inventario tiene antes de aceptar pedidos o iniciar una reposición.', solution: 'El concepto reúne entradas y salidas de mercadería, alertas por umbral y un historial de movimientos. Los roles separan el registro de almacén de la supervisión.', outcome: 'La demostración recorre la recepción, un ajuste de inventario y una alerta. El caso es conceptual y no representa una operación de cliente.', technologies: '', imageAlt: '', visual: 'stock', state: 'published', concept: true },
  { slug: 'concepto-tienda', title: 'Operación de tienda virtual', category: 'Comercio electrónico', summary: 'Un flujo de venta que conecta catálogo, pedidos y preparación de envíos.', challenge: 'Al crecer un catálogo, la operación comercial se vuelve difícil de seguir si cada canal maneja pedidos e inventario por separado.', solution: 'El concepto conecta el catálogo público con una bandeja de pedidos y estados de preparación. La interfaz permite identificar qué pedidos necesitan atención.', outcome: 'La demostración ilustra un recorrido desde el catálogo hasta la preparación del pedido. No se reportan métricas comerciales.', technologies: '', imageAlt: '', visual: 'store', state: 'published', concept: true },
  { slug: 'concepto-asistente', title: 'Asistente de operaciones', category: 'IA integrada', summary: 'Consultas internas respondidas desde documentación aprobada.', challenge: 'Las preguntas sobre procesos internos suelen repetirse. Encontrar la respuesta correcta lleva tiempo cuando las guías están repartidas entre distintas carpetas.', solution: 'El concepto permite consultar documentos aprobados y mostrar la fuente de cada respuesta. Las consultas sin evidencia suficiente se derivan a revisión humana.', outcome: 'La demostración ilustra respuestas con referencias y derivación. Su calidad debe evaluarse con documentos y preguntas reales antes de desplegarla.', technologies: '', imageAlt: '', visual: 'ai', state: 'published', concept: true },
];
