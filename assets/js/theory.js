function normalizeTopic(topic) {
  return String(topic || '').trim().toLowerCase();
}

function getLanguageExample(courseName, normalizedTopic) {
  const course = String(courseName || '').toLowerCase();

  if (normalizedTopic.includes('if') && !normalizedTopic.includes('elif') && !normalizedTopic.includes('else if') && !normalizedTopic.includes('elseif')) {
    if (course.includes('javascript')) {
      return `if (edad >= 18) {
  console.log("Mayor de edad");
}`;
    }
    if (course.includes('python')) {
      return `if edad >= 18:
    print("Mayor de edad")`;
    }
    return `if (edad >= 18) {
  System.out.println("Mayor de edad");
}`;
  }

  if (normalizedTopic.includes('elif')) {
    if (course.includes('javascript')) {
      return `if (edad < 18) {
  console.log("Menor de edad");
} else if (edad < 65) {
  console.log("Adulto");
} else {
  console.log("Adulto mayor");
}`;
    }
    if (course.includes('python')) {
      return `if edad < 18:
    print("Menor de edad")
elif edad < 65:
    print("Adulto")
else:
    print("Adulto mayor")`;
    }
    return `if (edad < 18) {
  System.out.println("Menor de edad");
} else if (edad < 65) {
  System.out.println("Adulto");
} else {
  System.out.println("Adulto mayor");
}`;
  }

  if (normalizedTopic.includes('match') || normalizedTopic.includes('case')) {
    if (course.includes('python')) {
      return `match valor:
    case 1:
        print("Uno")
    case 2:
        print("Dos")
    case _:
        print("Otro")`;
    }

    if (course.includes('javascript')) {
      return `switch (valor) {
  case 1:
    console.log("Uno");
    break;
  case 2:
    console.log("Dos");
    break;
  default:
    console.log("Otro");
}`;
    }

    return `switch (valor) {
  case 1:
    System.out.println("Uno");
    break;
  case 2:
    System.out.println("Dos");
    break;
  default:
    System.out.println("Otro");
}`;
  }

  if (normalizedTopic.includes('foreach')) {
    if (course.includes('javascript')) {
      return `const frutas = ["manzana", "pera", "uva"];
frutas.forEach((fruta) => {
  console.log(fruta);
});`;
    }
    if (course.includes('python')) {
      return `frutas = ["manzana", "pera", "uva"]
for fruta in frutas:
    print(fruta)`;
    }
    return `List<String> frutas = Arrays.asList("manzana", "pera", "uva");
frutas.forEach(fruta -> System.out.println(fruta));`;
  }

  if (normalizedTopic.includes('while') || normalizedTopic.includes('for') || normalizedTopic.includes('do')) {
    if (course.includes('javascript')) {
      return `for (let i = 0; i < 3; i++) {
  console.log(i);
}`;
    }
    if (course.includes('python')) {
      return `for i in range(3):
    print(i)`;
    }
    return `for (int i = 0; i < 3; i++) {
  System.out.println(i);
}`;
  }

  if (normalizedTopic.includes('func') || normalizedTopic.includes('método') || normalizedTopic.includes('method')) {
    if (course.includes('javascript')) {
      return `function sumar(a, b) {
  return a + b;
}`;
    }
    if (course.includes('python')) {
      return `def sumar(a, b):
    return a + b`;
    }
    return `static int sumar(int a, int b) {
  return a + b;
}`;
  }

  if (normalizedTopic.includes('clase') || normalizedTopic.includes('objeto') || normalizedTopic.includes('atrib') || normalizedTopic.includes('construct')) {
    if (course.includes('javascript')) {
      return `class Persona {
  constructor(nombre) {
    this.nombre = nombre;
  }
}`;
    }
    if (course.includes('python')) {
      return `class Persona:
    def __init__(self, nombre):
        self.nombre = nombre`;
    }
    return `class Persona {
  private String nombre;
  Persona(String nombre) {
    this.nombre = nombre;
  }
}`;
  }

  if (normalizedTopic.includes('arreglo') || normalizedTopic.includes('matriz') || normalizedTopic.includes('colecc')) {
    if (course.includes('javascript')) {
      return `const numeros = [10, 20, 30];`;
    }
    if (course.includes('python')) {
      return `numeros = [10, 20, 30]`;
    }
    return `int[] numeros = {10, 20, 30};`;
  }

  if (normalizedTopic.includes('recurs')) {
    if (course.includes('javascript')) {
      return `function factorial(n) {
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}`;
    }
    if (course.includes('python')) {
      return `def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)`;
    }
    return `static int factorial(int n) {
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}`;
  }

  if (normalizedTopic.includes('introducción')) {
    return `// Primer paso para comprender el problema`;
  }

  return `// Ejemplo breve y claro del tema`;
}

function isElseIfTopic(normalizedTopic) {
  return normalizedTopic.includes('elif') || normalizedTopic.includes('else if') || normalizedTopic.includes('elseif');
}

function buildTopicSpecificContent(topic, courseName) {
  const topicName = String(topic || '').trim();
  const normalized = normalizeTopic(topicName);
  const exampleCode = getLanguageExample(courseName, normalized);
  const courseLabel = String(courseName || '').trim() || 'el curso';
  const isPython = courseLabel.toLowerCase().includes('python');
  const keyword = isPython ? 'elif' : 'else if';

  if (isElseIfTopic(normalized)) {
    return {
      intro: isPython
        ? `En Python, ${keyword} permite encadenar condiciones alternativas después de un if. Es una forma ordenada de manejar múltiples casos sin repetir bloques if separados.`
        : `En ${courseLabel}, ${keyword} permite encadenar condiciones alternativas después de un if. Es una forma ordenada de manejar múltiples casos sin repetir bloques if separados.`,
      points: [
        'Se utiliza para agregar condiciones adicionales cuando la primera condición no se cumple.',
        'Evita crear múltiples if independientes para casos mutuamente excluyentes.',
        'Mejora la legibilidad al mantener la lógica secuencial en un solo bloque.',
        isPython
          ? 'En Python siempre se escribe después de un if y antes de un else opcional.'
          : 'En Java y JavaScript se escribe después de un if y antes de un else opcional.',
        'Ayuda a estructurar decisiones complejas con claridad.'
      ],
      callout: `El ${keyword} se usa para evaluar una segunda condición solo si la primera fue falsa. Es una forma más clara y compacta que anidar if dentro de else.`,
      example: `Por ejemplo, puedes usar ${keyword} para distinguir entre varias categorías de edad, resultados de evaluación o estados de un proceso.`,
      code: exampleCode
    };
  }

  if (normalized.includes('match') || normalized.includes('case')) {
    const isPythonCourse = courseLabel.toLowerCase().includes('python');
    const label = isPythonCourse ? 'match case' : 'switch';
    return {
      intro: isPythonCourse
        ? `En Python, ${label} permite seleccionar entre varias opciones de forma clara y organizada según el valor de una expresión. Es una estructura de control similar a switch en otros lenguajes, pero con una sintaxis más moderna y flexible que facilita la lectura del código.`
        : `En ${courseLabel}, ${label} permite seleccionar entre varias opciones de forma clara y organizada según el valor de una expresión. Es una estructura de control muy útil cuando se necesita evaluar múltiples casos de forma ordenada.`,
      points: [
        'Permite comparar un mismo valor contra varios casos posibles.',
        'Cada caso representa una alternativa que se evalúa hasta encontrar una coincidencia.',
        isPythonCourse
          ? 'Puede incluir un caso por defecto (case _:) para manejar valores que no coinciden con ningún caso.'
          : 'Puede incluir un caso por defecto para manejar valores que no coinciden con ningún caso.',
        'Mejora la legibilidad del código cuando existen muchas alternativas, evitando largas cadenas de condiciones.',
        'Facilita la organización de la lógica de decisión en programas con múltiples opciones.'
      ],
      callout: isPythonCourse
        ? `${label} se utiliza cuando varias decisiones dependen del mismo valor. Permite escribir código más limpio, ordenado y fácil de mantener al agrupar todas las alternativas en una sola estructura.`
        : `${label} se utiliza cuando varias decisiones dependen del mismo valor. Permite escribir código más limpio, ordenado y fácil de mantener al agrupar todas las alternativas en una sola estructura.`,
      example: `Puedes usar ${label} para responder según una opción de menú, un valor numérico o diferentes estados de un programa.`,
      code: exampleCode
    };
  }

  if (normalized.includes('foreach')) {
    return {
      intro: `En ${courseLabel}, ${topicName} permite recorrer cada elemento de una colección de forma sencilla y legible. Es ideal para trabajar con listas, arreglos o conjuntos de datos sin escribir bucles largos.`,
      points: [
        'Recorre cada elemento de una colección automáticamente.',
        'Reduce la necesidad de manejar índices manualmente.',
        'Mejora la claridad del código cuando se necesita procesar todos los valores.',
        'Es útil para mostrar información, filtrar datos o aplicar una operación a cada elemento.',
        'Ayuda a mantener el código más limpio y fácil de entender.'
      ],
      callout: `${topicName} es una opción práctica para trabajar con colecciones cuando se desea ejecutar una acción para cada elemento sin complicar la lógica del programa.`,
      example: `Puedes usar ${topicName} para mostrar nombres, sumar valores o modificar cada elemento de una lista.`,
      code: exampleCode
    };
  }

  if (normalized.includes('if') && !normalized.includes('elif')) {
    return {
      intro: `En ${courseName}, ${topicName} permite tomar decisiones con base en una condición. Este mecanismo es esencial para controlar el flujo del programa y elegir entre alternativas según el resultado evaluado.`,
      points: [
        'Evalúa una condición lógica y determina qué bloque de instrucciones debe ejecutarse.',
        'Permite responder a situaciones concretas, como validar datos, comprobar permisos o comparar valores.',
        'Mejora la claridad del programa cuando se usan condiciones simples y bien definidas.',
        'Las buenas prácticas recomiendan escribir condiciones fáciles de leer y evitar lógica ambigua.',
        'Un error frecuente es confundir el operador de asignación con el de comparación.'
      ],
      callout: `Una condición debe ser clara, verificable y coherente con el problema que se intenta resolver. Si la lógica no está bien expresada, el programa puede tomar decisiones incorrectas.`,
      example: `Por ejemplo, puedes usar ${topicName} para comprobar si un usuario tiene acceso, si una edad cumple un requisito o si un valor supera un umbral.`,
      code: exampleCode
    };
  }

  if (normalized.includes('func') || normalized.includes('método') || normalized.includes('method')) {
    return {
      intro: `En ${courseName}, ${topicName} permite dividir un problema complejo en partes más pequeñas y reutilizables. Esta estrategia mejora la organización del código y facilita su mantenimiento.`,
      points: [
        'Encapsula una acción específica dentro de un bloque de código independiente.',
        'Favorece la reutilización y reduce la duplicación de instrucciones.',
        'Mejora la lectura del programa al separar responsabilidades.',
        'Las funciones bien diseñadas suelen resolver una tarea concreta y retornar un resultado útil.',
        'Un error común es crear funciones demasiado largas o con demasiadas responsabilidades.'
      ],
      callout: `Una función debe resolver una tarea clara y estar preparada para reutilizarse en distintos contextos. Si intenta hacer demasiado, se vuelve difícil de probar y de mantener.`,
      example: `Puedes emplear ${topicName} para sumar valores, transformar datos o validar información antes de mostrarla.`,
      code: exampleCode
    };
  }

  if (normalized.includes('clase') || normalized.includes('objeto') || normalized.includes('atrib') || normalized.includes('construct')) {
    return {
      intro: `En ${courseName}, ${topicName} ayuda a modelar entidades del mundo real mediante estructuras organizadas. Este enfoque permite representar datos y comportamientos de forma coherente.`,
      points: [
        'Agrupa datos y operaciones relacionadas en una sola unidad.',
        'Facilita la abstracción y la organización de un sistema más complejo.',
        'Permite crear múltiples objetos a partir de una misma plantilla.',
        'Los atributos describen el estado del objeto y los métodos definen su comportamiento.',
        'Una buena práctica es mantener las clases enfocadas en una responsabilidad clara.'
      ],
      callout: `Una clase debe representar una idea concreta y bien definida. Si mezcla demasiadas responsabilidades, el diseño se vuelve confuso y difícil de extender.`,
      example: `Un ejemplo clásico es una clase Persona con atributos como nombre y edad, junto con operaciones que describen su comportamiento.`,
      code: exampleCode
    };
  }

  if (normalized.includes('arreglo') || normalized.includes('matriz') || normalized.includes('colecc')) {
    return {
      intro: `En ${courseName}, ${topicName} permite almacenar varias piezas de información en una sola estructura ordenada. Esta herramienta es muy útil cuando se trabaja con listas o conjuntos de datos relacionados.`,
      points: [
        'Organiza información relacionada en una sola colección.',
        'Facilita el acceso a los elementos mediante índices o posiciones.',
        'Simplifica el manejo de datos cuando se requiere recorrer o comparar varios valores.',
        'Es importante elegir una estructura adecuada según la naturaleza del problema.',
        'Un error frecuente es trabajar con índices incorrectos o asumir que todas las posiciones están llenas.'
      ],
      callout: `Las estructuras de datos son muy poderosas, pero deben usarse con criterio. Un uso inadecuado puede dificultar la comprensión y provocar errores de lógica.`,
      example: `Puedes usar ${topicName} para guardar nombres, notas, resultados o información que debe procesarse en conjunto.`,
      code: exampleCode
    };
  }

  if (normalized.includes('recurs')) {
    return {
      intro: `En ${courseName}, ${topicName} consiste en resolver un problema descomponiéndolo en subproblemas más pequeños y similares. Es una técnica poderosa cuando el problema tiene una estructura repetitiva.`,
      points: [
        'Reduce un problema complejo a una versión más simple del mismo.',
        'Requiere una condición base para detener la descomposición.',
        'Es útil en problemas como recorridos, búsquedas o cálculos matemáticos.',
        'Se debe usar con cuidado para evitar un crecimiento excesivo de llamadas y problemas de rendimiento.',
        'Una buena práctica es verificar que la solución recursiva sea realmente más clara que una iterativa.'
      ],
      callout: `La recursividad es elegante, pero también exige disciplina. Si la condición base no está bien definida, el algoritmo puede entrar en un ciclo infinito de llamadas.`,
      example: `Un ejemplo clásico es calcular el factorial de un número o recorrer una estructura jerárquica.`,
      code: exampleCode
    };
  }

  if (normalized.includes('introducción')) {
    return {
      intro: `En ${courseName}, ${topicName} presenta el contexto general del lenguaje y del pensamiento computacional. Esta introducción ayuda a comprender el propósito de los conceptos que se estudiarán después.`,
      points: [
        'Ofrece una visión general del tema y de su importancia.',
        'Ayuda a comprender la intención detrás de las estructuras y las instrucciones.',
        'Sirve como base para estudiar ideas más avanzadas con mayor seguridad.',
        'Favorece la conexión entre teoría y práctica desde el inicio del aprendizaje.',
        'Una lectura cuidadosa reduce confusiones en temas posteriores.'
      ],
      callout: `Entender el panorama general es clave para avanzar con confianza. Cuando se comprende el objetivo del tema, resulta más sencillo aplicar los conceptos en ejercicios reales.`,
      example: `Puedes imaginar este tema como la puerta de entrada a la lógica, la organización del código y la resolución de problemas.`,
      code: exampleCode
    };
  }

  return {
    intro: `En ${courseName}, ${topicName} es un concepto central para comprender cómo se resuelven problemas con claridad y orden. Su estudio fortalece la lógica y la capacidad de construir soluciones más mantenibles.`,
    points: [
      'Organiza el pensamiento y la solución del problema.',
      'Permite escribir programas más legibles, comprensibles y mantenibles.',
      'Facilita la transición hacia tareas más complejas.',
      'Ayuda a conectar la teoría con situaciones concretas del desarrollo de software.',
      'La práctica constante mejora la comprensión y reduce los errores de diseño.'
    ],
    callout: `La práctica constante ayuda a consolidar este concepto y a transferirlo a otros problemas de programación con mayor seguridad.`,
    example: `Puedes aplicar ${topicName} en ejercicios breves para verificar si comprendes el patrón correcto y su propósito.`,
    code: exampleCode
  };
}

export function buildTheoryContent(course, category, topic) {
  const topicName = String(topic || '').trim();
  const content = buildTopicSpecificContent(topicName, course.name);
  const summary = `En resumen, ${topicName} te ayuda a pensar de forma más clara, aplicar lógica y construir soluciones más ordenadas en ${course.name}.`;

  return {
    sections: [
      { type: 'intro', title: 'Introducción', content: content.intro },
      { type: 'list', title: 'Conceptos clave', items: content.points },
      { type: 'callout', title: 'Idea importante', content: content.callout },
      { type: 'example', title: 'Ejemplo guiado', content: content.example, code: content.code },
      { type: 'list', title: 'Errores frecuentes', items: [
        'Olvidar la lógica del problema.',
        'Usar una estructura incorrecta para la situación.',
        'No revisar el resultado con ejemplos sencillos.'
      ] },
      { type: 'summary', title: 'Resumen', content: summary }
    ],
    summary,
    highlights: content.points.slice(0, 3)
  };
}
