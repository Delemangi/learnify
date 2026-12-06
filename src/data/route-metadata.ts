export type RouteMetadata = {
  readonly description: string;
  readonly index: boolean;
  readonly title: string;
};

export const SITE = 'https://learnify.mk';

// Also read by vite.config.js, which writes each route's own HTML file so
// crawlers and link previews see its metadata without running JavaScript.
export const METADATA_BY_PATH: Readonly<Record<string, RouteMetadata>> = {
  '/': {
    description:
      'Learnify.mk нуди приватни часови за предмети од ФИНКИ со фокус на подобро разбирање, поефикасна подготовка и полесно положување испити.',
    index: true,
    title: 'Learnify.mk | Приватни часови за ФИНКИ',
  },
  '/about': {
    description:
      'Запознај го тимот на Learnify.mk и дознај како им помагаме на студентите на ФИНКИ.',
    index: true,
    title: 'За нас | Learnify.mk',
  },
  '/banner': {
    description: 'Креирај и преземи банер со Learnify.mk генераторот.',
    index: false,
    title: 'Генератор на банери | Learnify.mk',
  },
};

export const NOT_FOUND_METADATA: RouteMetadata = {
  description:
    'Побарај часови за ФИНКИ или врати се на почетната страница на Learnify.mk.',
  index: false,
  title: 'Страницата не е пронајдена | Learnify.mk',
};
