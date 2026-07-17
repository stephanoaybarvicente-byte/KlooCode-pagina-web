// Módulo que define el catálogo de cursos, la estructura de temas
// y genera el contenido dinámico: teoría, ejercicios, vídeo y quiz.
import { getLevelLabel } from './learning-utils.js';
import { buildTheoryContent } from './theory.js';
import { getTopicQuizQuestions } from './quiz-bank.js';
import { videoManager } from './videos.js';

export const courseCatalog = [
  {
    id: 'java',
    name: 'Java',
    description: 'Construye bases sólidas con lógica, clases y ejercicios enfocados en el desarrollo backend.',
    image: 'assets/images/java.png',
    accent: '#f59e0b'
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    description: 'Explora la programación web, interacción y lógica con un enfoque claro y moderno.',
    image: 'assets/images/javascript.png',
    accent: '#eab308'
  },
  {
    id: 'python',
    name: 'Python',
    description: 'Aprende de forma sencilla y potente con sintaxis legible y ejercicios aplicados.',
    image: 'assets/images/python.png',
    accent: '#22c55e'
  }
];

export const categoryOptions = {
  algoritmos: {
    title: 'Algoritmos',
    description: 'Domina la lógica de programación y la estructura de tus soluciones.'
  },
  poo: {
    title: 'Programación Orientada a Objetos',
    description: 'Organiza tus ideas con clases, objetos y principios esenciales.'
  }
};

const topicMap = {
  algoritmos: {
    principiante: [
      'Introducción',
      'Variables',
      'Tipos de datos',
      'Entrada de datos',
      'Salida de datos',
      'Operadores',
      'if',
      'if else',
      'elif',
      'match case',
      'while',
      'do while',
      'for'
    ],
    intermedio: ['break', 'continue', 'Arreglos', 'Matrices', 'Funciones', 'Métodos'],
    avanzado: ['Recursividad', 'Algoritmos de búsqueda', 'Algoritmos de ordenación', 'Programación dinámica']
  },
  poo: {
    principiante: ['Introducción', 'Clases', 'Objetos', 'Atributos', 'Métodos', 'Constructores'],
    intermedio: ['Encapsulamiento', 'Herencia', 'Polimorfismo', 'Abstracción', 'Interfaces'],
    avanzado: ['Sobrecarga', 'Sobrescritura', 'Colecciones', 'Excepciones', 'Principios SOLID']
  }
};

// Normaliza un tema para comparaciones (sin mayúsculas ni espacios extra).
function normalizeTopic(topic) {
  return String(topic || '').trim().toLowerCase();
}

function getTopicsForCourse(courseId, category) {
  const groups = topicMap[category] || {};
  const topicsByLevel = {};

  Object.entries(groups).forEach(([level, topics]) => {
    topicsByLevel[level] = [...topics];

    if ((courseId === 'java' || courseId === 'javascript') && level === 'principiante') {
      const hasForeach = topicsByLevel[level].some((topic) => normalizeTopic(topic) === 'foreach');
      if (!hasForeach) {
        const forIndex = topicsByLevel[level].findIndex((topic) => normalizeTopic(topic) === 'for');
        if (forIndex >= 0) {
          topicsByLevel[level].splice(forIndex + 1, 0, 'foreach');
        } else {
          topicsByLevel[level].push('foreach');
        }
      }
    }
  });

  return topicsByLevel;
}

function getDisplayTopicName(courseId, topic) {
  const normalized = normalizeTopic(topic);
  const isJavaOrJavaScript = courseId === 'java' || courseId === 'javascript';

  if (isJavaOrJavaScript && (normalized === 'elif' || normalized === 'else if' || normalized === 'elseif')) {
    return 'else if';
  }

  if (isJavaOrJavaScript && normalized === 'match case') {
    return 'switch';
  }

  return String(topic || '').trim();
}

// Construye el bloque de teoría delegando en `theory.buildTheoryContent`.
function buildTheory(course, category, topic) {
  return buildTheoryContent(course, category, topic);
}

// Provee pequeñas pistas de sintaxis por lenguaje para generar ejercicios.
function getLanguageSyntax(course) {
  if (course.id === 'java') {
    return {
      declaration: 'int',
      print: 'System.out.println',
      loopStart: 'for (int i = 0; i < 3; i++) {',
      classKeyword: 'class',
      methodKeyword: 'static int',
      comment: '//',
      semicolon: ';'
    };
  }

  if (course.id === 'javascript') {
    return {
      declaration: 'let',
      print: 'console.log',
      loopStart: 'for (let i = 0; i < 3; i++) {',
      classKeyword: 'class',
      methodKeyword: 'function',
      comment: '//',
      semicolon: ';'
    };
  }

  return {
    declaration: 'valor',
    print: 'print',
    loopStart: 'for i in range(3):',
    classKeyword: 'class',
    methodKeyword: 'def',
    comment: '#',
    semicolon: ''
  };
}

// Genera un conjunto de ejercicios (plantillas y soluciones) según el tema
// y el lenguaje del curso. Devuelve hasta 4 ejercicios listos para usar.
function buildExercisePool(course, category, topic) {
  const topicName = normalizeTopic(topic);
  const languageHint = course.name;
  const syntax = getLanguageSyntax(course);
  const baseExercises = [];
  const isPython = course.id === 'python';

  const addExercise = ({ title, prompt, starterCode, expectedAnswer, explanation, fullSolution, feedback }) => {
    baseExercises.push({
      title,
      prompt,
      starterCode,
      expectedAnswer,
      explanation,
      fullSolution,
      feedback
    });
  };

  if (isPython) {
    if (topicName.includes('variables') || topicName.includes('tipos')) {
      addExercise({
        title: 'Completa el nombre de la variable',
        prompt: 'Completa el identificador que almacena el resultado final.',
        starterCode: `edad = 20
________ = edad + 5
print(resultado)`,
        expectedAnswer: 'resultado',
        explanation: 'La variable correcta es la que se usa después para mostrar el resultado.',
        fullSolution: `edad = 20\nresultado = edad + 5\nprint(resultado)`,
        feedback: 'Este ejercicio te ayuda a reconocer qué nombre de variable se utiliza más adelante.'
      });

      addExercise({
        title: 'Completa el operador',
        prompt: 'Completa el operador que actualiza el valor de una variable.',
        starterCode: `total = 10
total ________ 5
print(total)`,
        expectedAnswer: '+=',
        explanation: 'La operación correcta suma el nuevo valor al existente de forma compacta.',
        fullSolution: `total = 10\ntotal += 5\nprint(total)`,
        feedback: 'La asignación compuesta te permite modificar una variable de manera más breve.'
      });
    }

    if (topicName.includes('if')) {
      addExercise({
        title: 'Completa la condición',
        prompt: 'Completa la condición del if para validar si la persona es mayor de edad.',
        starterCode: `edad = 18
if ________:
    print("Mayor de edad")`,
        expectedAnswer: 'edad >= 18',
        explanation: 'La condición debe evaluar si la edad es igual o mayor que 18.',
        fullSolution: `edad = 18\nif edad >= 18:\n    print("Mayor de edad")`,
        feedback: 'Una condición clara permite decidir con precisión si un bloque debe ejecutarse.'
      });

      addExercise({
        title: 'Completa el mensaje',
        prompt: 'Completa la instrucción que se ejecuta cuando la condición es verdadera.',
        starterCode: `numero = 12
if numero > 10:
    ________`,
        expectedAnswer: 'print(numero)',
        explanation: 'La instrucción correcta muestra el valor cuando la condición se cumple.',
        fullSolution: `numero = 12\nif numero > 10:\n    print(numero)`,
        feedback: 'El bloque del if debe producir una acción concreta y útil.'
      });
    }

    if (topicName.includes('while') || topicName.includes('for') || topicName.includes('do')) {
      addExercise({
        title: 'Completa la condición del bucle',
        prompt: 'Completa la condición para que el ciclo se repita la cantidad correcta de veces.',
        starterCode: `contador = 0
while ________:
    print(contador)
    contador += 1`,
        expectedAnswer: 'contador < 3',
        explanation: 'La condición del ciclo define cuántas veces se ejecutará el bloque.',
        fullSolution: `contador = 0\nwhile contador < 3:\n    print(contador)\n    contador += 1`,
        feedback: 'Un bucle necesita una condición de salida clara para evitar repeticiones innecesarias.'
      });

      addExercise({
        title: 'Completa el encabezado del for',
        prompt: 'Completa la parte faltante del encabezado del ciclo for.',
        starterCode: `for ________:
    print("Hola")`,
        expectedAnswer: 'i in range(3)',
        explanation: 'El encabezado del for define cómo empieza, cómo avanza y hasta dónde llega la repetición.',
        fullSolution: `for i in range(3):\n    print("Hola")`,
        feedback: 'El encabezado del for organiza la repetición de manera precisa y ordenada.'
      });
    }

    if (topicName.includes('func') || topicName.includes('método') || topicName.includes('method')) {
      addExercise({
        title: 'Completa el nombre de la función',
        prompt: 'Completa el identificador de la función que realizará la suma.',
        starterCode: `def ________(a, b):
    return a + b`,
        expectedAnswer: 'sumar',
        explanation: 'El nombre correcto permite invocar la función de forma clara y sencilla.',
        fullSolution: `def sumar(a, b):\n    return a + b`,
        feedback: 'Elegir un buen nombre hace que la función sea más fácil de entender.'
      });

      addExercise({
        title: 'Completa el valor de retorno',
        prompt: 'Completa la expresión que devuelve el resultado de la función.',
        starterCode: `def sumar(a, b):
    return ________`,
        expectedAnswer: 'a + b',
        explanation: 'La función debe devolver el valor calculado cuando se invoca.',
        fullSolution: `def sumar(a, b):\n    return a + b`,
        feedback: 'Las funciones se vuelven más útiles cuando retornan resultados claros.'
      });
    }

    if (topicName.includes('clase') || topicName.includes('objeto') || topicName.includes('atrib') || topicName.includes('construct')) {
      addExercise({
        title: 'Completa el atributo',
        prompt: 'Completa la declaración del atributo de la clase.',
        starterCode: `class Persona:
    ________

objeto = Persona()`,
        expectedAnswer: 'nombre = ""',
        explanation: 'El atributo representa el estado que guarda cada objeto.',
        fullSolution: `class Persona:\n    nombre = ""\n\nobjeto = Persona()`,
        feedback: 'Los atributos describen la información que cada objeto puede almacenar.'
      });

      addExercise({
        title: 'Completa el constructor',
        prompt: 'Completa la línea que inicializa el estado del objeto.',
        starterCode: `class Persona:
    def __init__(self):
        ________`,
        expectedAnswer: 'self.nombre = ""',
        explanation: 'El constructor prepara el objeto con valores iniciales correctos.',
        fullSolution: `class Persona:\n    def __init__(self):\n        self.nombre = ""`,
        feedback: 'Los constructores ayudan a preparar el objeto desde su creación.'
      });
    }

    if (topicName.includes('arreglo') || topicName.includes('matriz') || topicName.includes('colecc')) {
      addExercise({
        title: 'Completa el índice',
        prompt: 'Completa la posición del arreglo que quieres consultar.',
        starterCode: `numeros = [10, 20, 30]
print(numeros[______])`,
        expectedAnswer: '1',
        explanation: 'El índice correcto permite acceder al elemento deseado de la colección.',
        fullSolution: `numeros = [10, 20, 30]\nprint(numeros[1])`,
        feedback: 'Los arreglos se accesan mediante índices concretos y precisos.'
      });
    }

    if (topicName.includes('herencia') || topicName.includes('polimorf') || topicName.includes('encapsul')) {
      addExercise({
        title: 'Completa la herencia',
        prompt: 'Completa la parte que indica de qué clase hereda la nueva clase.',
        starterCode: `class Perro(________):
    pass`,
        expectedAnswer: 'Animal',
        explanation: 'La herencia permite reutilizar características de una clase base.',
        fullSolution: `class Perro(Animal):\n    pass`,
        feedback: 'La herencia organiza mejor el diseño cuando varias clases comparten comportamiento.'
      });
    }
  } else {
    if (topicName.includes('variables') || topicName.includes('tipos')) {
      addExercise({
        title: 'Completa la variable',
        prompt: 'Completa únicamente el nombre de la variable que almacena el resultado.',
        starterCode: `${syntax.declaration} edad = 20;\n${syntax.declaration} ________ = edad + 5;\n${syntax.print}(valor);`,
        expectedAnswer: 'valor',
        explanation: 'La variable correcta es la que se usa después para mostrar el resultado.',
        fullSolution: `${syntax.declaration} edad = 20;\n${syntax.declaration} valor = edad + 5;\n${syntax.print}(valor);`,
        feedback: 'En este ejercicio solo debías completar el identificador de la variable que se utiliza después.'
      });

      addExercise({
        title: 'Completa la operación',
        prompt: 'Completa la operación que actualiza el valor de una variable.',
        starterCode: `${syntax.declaration} total = 10;\ntotal ________ 5;\n${syntax.print}(total);`,
        expectedAnswer: '+=',
        explanation: 'La operación correcta suma el nuevo valor al existente de manera compacta.',
        fullSolution: `${syntax.declaration} total = 10;\ntotal += 5;\n${syntax.print}(total);`,
        feedback: 'La asignación compuesta es la forma más clara de sumar al valor actual.'
      });
    }

    if (topicName.includes('if')) {
      addExercise({
        title: 'Completa la condición',
        prompt: 'Completa únicamente la condición del if para verificar si la persona es mayor de edad.',
        starterCode: `int edad = 18;\nif (__________) {\n  ${syntax.print}("Mayor de edad");\n}`,
        expectedAnswer: 'edad >= 18',
        explanation: 'La condición correcta evalúa si la edad es igual o mayor que 18.',
        fullSolution: `int edad = 18;\nif (edad >= 18) {\n  ${syntax.print}("Mayor de edad");\n}`,
        feedback: 'El if necesita una condición lógica exacta para decidir si entra o no en el bloque.'
      });

      addExercise({
        title: 'Completa la instrucción',
        prompt: 'Completa únicamente la instrucción que se ejecuta cuando la condición es verdadera.',
        starterCode: `int numero = 12;\nif (numero > 10) {\n  ________\n}`,
        expectedAnswer: 'System.out.println(numero);',
        explanation: 'La instrucción correcta muestra el valor cuando la condición se cumple.',
        fullSolution: `int numero = 12;\nif (numero > 10) {\n  System.out.println(numero);\n}`,
        feedback: 'El bloque del if debe ejecutar una acción concreta cuando la condición se cumple.'
      });
    }

    if (topicName.includes('while') || topicName.includes('for') || topicName.includes('do')) {
      addExercise({
        title: 'Completa la condición del ciclo',
        prompt: 'Completa únicamente la condición del ciclo para que se repita el número de veces correcto.',
        starterCode: `int contador = 0;\nwhile (________) {\n  ${syntax.print}(contador);\n  contador++;\n}`,
        expectedAnswer: 'contador < 3',
        explanation: 'La condición del ciclo define cuántas veces se ejecutará el bloque.',
        fullSolution: `int contador = 0;\nwhile (contador < 3) {\n  ${syntax.print}(contador);\n  contador++;\n}`,
        feedback: 'Un ciclo necesita una condición de salida clara para evitar repeticiones innecesarias.'
      });

      addExercise({
        title: 'Completa el encabezado del for',
        prompt: 'Completa únicamente la parte faltante del encabezado del ciclo for.',
        starterCode: `${syntax.loopStart}\n  ${syntax.print}("Hola");\n}`,
        expectedAnswer: 'for (let i = 0; i < 3; i++) {',
        explanation: 'El encabezado del for define desde dónde empieza, hasta dónde llega y cómo avanza el contador.',
        fullSolution: `for (let i = 0; i < 3; i++) {\n  console.log("Hola");\n}`,
        feedback: 'El encabezado del for organiza la repetición de manera precisa y ordenada.'
      });
    }

    if (topicName.includes('func') || topicName.includes('método') || topicName.includes('method')) {
      addExercise({
        title: 'Completa la devolución',
        prompt: 'Completa únicamente la instrucción que devuelve el resultado de la función.',
        starterCode: `${syntax.methodKeyword} sumar(int a, int b) {\n  ________\n}`,
        expectedAnswer: 'return a + b;',
        explanation: 'La función debe devolver el valor calculado cuando se invoca.',
        fullSolution: `static int sumar(int a, int b) {\n  return a + b;\n}`,
        feedback: 'Las funciones se vuelven más útiles cuando devuelven resultados claros y esperados.'
      });
    }

    if (topicName.includes('clase') || topicName.includes('objeto') || topicName.includes('atrib') || topicName.includes('construct')) {
      addExercise({
        title: 'Completa el atributo',
        prompt: 'Completa únicamente la declaración del atributo de la clase.',
        starterCode: `class Persona {\n  ________\n}\n\nPersona persona = new Persona();`,
        expectedAnswer: 'String nombre;',
        explanation: 'El atributo representa el estado del objeto dentro de la clase.',
        fullSolution: `class Persona {\n  String nombre;\n}\n\nPersona persona = new Persona();`,
        feedback: 'Los atributos describen la información que cada objeto puede guardar.'
      });

      addExercise({
        title: 'Completa el constructor',
        prompt: 'Completa únicamente la parte faltante del constructor.',
        starterCode: `class Persona {\n  Persona() {\n    ________\n  }\n}`,
        expectedAnswer: 'this.nombre = "";',
        explanation: 'El constructor inicializa el estado del objeto cuando se crea.',
        fullSolution: `class Persona {\n  Persona() {\n    this.nombre = "";\n  }\n}`,
        feedback: 'Los constructores ayudan a preparar el objeto con valores iniciales correctos.'
      });
    }

    if (topicName.includes('arreglo') || topicName.includes('matriz') || topicName.includes('colecc')) {
      addExercise({
        title: 'Completa el acceso al elemento',
        prompt: 'Completa únicamente la expresión que accede a una posición del arreglo.',
        starterCode: `let numeros = [10, 20, 30];\n${syntax.print}(numeros[______]);`,
        expectedAnswer: '1',
        explanation: 'El índice correcto permite acceder al elemento deseado en la colección.',
        fullSolution: `let numeros = [10, 20, 30];\nconsole.log(numeros[1]);`,
        feedback: 'Los arreglos se recorren y se accede a ellos mediante índices concretos.'
      });
    }

    if (topicName.includes('herencia') || topicName.includes('polimorf') || topicName.includes('encapsul')) {
      addExercise({
        title: 'Completa la herencia',
        prompt: 'Completa únicamente la parte que indica la relación de herencia.',
        starterCode: `class Perro ________ Animal {\n}`,
        expectedAnswer: 'extends',
        explanation: 'La herencia permite que una clase obtenga propiedades de otra.',
        fullSolution: `class Perro extends Animal {\n}`,
        feedback: 'La herencia organiza mejor el diseño cuando varias clases comparten características.'
      });
    }
  }

  if (baseExercises.length === 0) {
    addExercise({
      title: isPython ? `Completa el fragmento de ${topic}` : `Completa el fragmento de ${topic}`,
      prompt: `Completa únicamente la parte faltante del código para trabajar con ${topic} en ${languageHint}.`,
      starterCode: isPython
        ? `valor = 5\nresultado = valor ________ 2\nprint(resultado)`
        : `let valor = 5;\nlet resultado = valor ________ 2;\n${syntax.print}(resultado);`,
      expectedAnswer: isPython ? '+=' : '+',
      explanation: `Este ejercicio te ayuda a comprender ${topic} con un fragmento breve y guiado.`,
      fullSolution: isPython ? `valor = 5\nresultado = valor + 2\nprint(resultado)` : `let valor = 5;\nlet resultado = valor + 2;\nconsole.log(resultado);`,
      feedback: 'El objetivo es reforzar una única idea del tema en un contexto ya preparado.'
    });
  }

  return baseExercises.slice(0, 4).map((exercise, index) => ({
    ...exercise,
    id: `${topicName}-${index}`
  }));
}

// Construye el array de preguntas para el quiz del tema.
function buildQuiz(course, topic) {
  return getTopicQuizQuestions(topic, course.name).map((item, index) => ({
    ...item,
    question: `${item.question}`
  }));
}

// Obtiene la URL del vídeo embebido para el tema usando `videoManager`.
function buildVideoUrl(courseId, topic) {
  return videoManager.getVideoUrl(courseId, topic);
}

// Utilidades públicas del módulo
export function getCourseById(courseId) {
  return courseCatalog.find((course) => course.id === courseId) || courseCatalog[0];
}

export function getTopicList(courseId, category) {
  const groups = getTopicsForCourse(courseId, category);
  const levels = Object.entries(groups);
  return levels.flatMap(([level, topics]) => topics.map((topic) => ({
    id: getDisplayTopicName(courseId, topic).toLowerCase().replace(/\s+/g, '-'),
    name: getDisplayTopicName(courseId, topic),
    level,
    levelLabel: getLevelLabel(level)
  })));
}

export function getTopicGroups(courseId, category) {
  const groups = getTopicsForCourse(courseId, category);
  return Object.entries(groups).map(([level, topics]) => ({
    level,
    levelLabel: getLevelLabel(level),
    topics: topics.map((topic) => ({
      id: getDisplayTopicName(courseId, topic).toLowerCase().replace(/\s+/g, '-'),
      name: getDisplayTopicName(courseId, topic),
      level,
      levelLabel: getLevelLabel(level)
    }))
  }));
}

// Construye todo el contenido necesario para una vista de tema:
// teoría, ejercicios, vídeo, quiz y práctica.
export function getTopicContent(courseId, category, topic) {
  const course = getCourseById(courseId);
  const resolvedTopic = getDisplayTopicName(course.id, topic);
  const theory = buildTheory(course, category, resolvedTopic);
  const exercises = buildExercisePool(course, category, resolvedTopic);
  const videoUrl = buildVideoUrl(course.id, resolvedTopic);
  const quiz = buildQuiz(course, resolvedTopic);
  const practice = {
    prompt: `Escribe una solución breve y clara sobre ${resolvedTopic} en ${course.name}. Explica qué hace tu propuesta y cómo se relaciona con el problema planteado.`,
    solution: `Una propuesta sencilla para ${resolvedTopic} consiste en dividir el problema en pasos, usar variables o estructuras adecuadas y comprobar el resultado con un ejemplo básico.`,
    explanation: `Esta solución es válida porque organiza el pensamiento, demuestra comprensión del tema y permite verificar el resultado con un ejemplo claro.`,
    feedback: 'Recuerda que la práctica se vuelve más sencilla cuando relacionas cada paso con el problema real.'
  };

  return { course, topic: resolvedTopic, category, level: getTopicLevel(course.id, category, resolvedTopic), theory, bestPractices: theory.bestPractices, videoUrl, quiz, practice, exercises };
}

// Determina el nivel (principiante/intermedio/avanzado) para un topic.
function getTopicLevel(courseId, category, topic) {
  const groups = getTopicsForCourse(courseId, category);
  const entry = Object.entries(groups).find(([, topics]) => topics.includes(topic));
  return entry ? entry[0] : 'principiante';
}
