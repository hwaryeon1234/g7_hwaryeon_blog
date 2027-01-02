const footerSelector = '.mg-footer-business';
const sourceSelector = '.mg-footer-business-source';

const sections = {
  registration: '🧾',
  address: '📍',
  contact: '☎️',
  hosting: '🖥️',
};

const locales = {
  ko: {
    fields: ['상호', '대표', '사업자등록번호', '통신판매업 신고번호', '주소', '전화', '이메일', '호스팅 서비스 제공자'],
    titles: ['사업자 등록 정보', '사업장 주소', '연락처', '호스팅'],
  },
  en: {
    fields: ['Company', 'Representative', 'Business registration No.', 'Mail-order business No.', 'Address', 'Phone', 'Email', 'Hosting provider'],
    titles: ['Business registration', 'Business address', 'Contact', 'Hosting'],
  },
  ja: {
    fields: ['商号', '代表者', '事業者登録番号', '通信販売業届出番号', '住所', '電話', 'メール', 'ホスティングサービス提供者'],
    titles: ['事業者登録情報', '事業所住所', '連絡先', 'ホスティング'],
  },
};

type Section = keyof typeof sections;
const fieldSections: Section[] = [
  'registration', 'registration', 'registration', 'registration', 'address', 'contact', 'contact', 'hosting',
];

function groupBusinessInfo(footer: HTMLElement): void {
  const source = footer.querySelector<HTMLElement>(sourceSelector);
  const output = footer.querySelector<HTMLElement>('.mg-footer-business-groups');
  if (!source || !output) return;

  // The commerce plugin owns the original landmark. Leave it in place so G7 can update it.
  const landmark = source.querySelector('[role="contentinfo"]');
  const fields = Array.from(landmark?.firstElementChild?.children ?? []);
  const locale = Object.values(locales).find(({ fields: labels }) =>
    fields.length > 0 && fields.every(field => labels.includes(field.firstElementChild?.textContent?.trim() ?? '')),
  );

  if (!locale || fields.some(field => !field.matches('span') || !field.children[1]?.matches('span'))) {
    output.replaceChildren();
    output.hidden = true;
    source.hidden = false;
    return;
  }

  const lists = new Map<Section, HTMLDListElement>();
  for (const field of fields) {
    const label = field.children[0].textContent?.trim() ?? '';
    const section = fieldSections[locale.fields.indexOf(label)];
    let list = lists.get(section);
    if (!list) {
      list = document.createElement('dl');
      lists.set(section, list);
    }

    const pair = document.createElement('div');
    const term = document.createElement('dt');
    term.textContent = label;
    const value = document.createElement('dd');
    value.textContent = field.children[1].textContent;
    for (const link of field.querySelectorAll<HTMLAnchorElement>('a[href]')) {
      if (!['http:', 'https:', 'mailto:', 'tel:'].includes(link.protocol)) continue;
      const copy = document.createElement('a');
      copy.href = link.href;
      copy.textContent = link.textContent;
      if (link.target === '_blank') {
        copy.target = '_blank';
        copy.rel = 'noopener noreferrer';
      }
      value.append(copy);
    }
    pair.append(term, value);
    list.append(pair);
  }

  const fragment = document.createDocumentFragment();
  (Object.keys(sections) as Section[]).forEach((key, index) => {
    const list = lists.get(key);
    if (!list) return;

    const section = document.createElement('section');
    section.className = `mg-footer-business-group is-${key}`;
    const title = document.createElement('h2');
    const emoji = document.createElement('span');
    emoji.setAttribute('aria-hidden', 'true');
    emoji.textContent = sections[key];
    title.append(emoji, locale.titles[index]);
    section.append(title, list);
    fragment.append(section);
  });

  output.replaceChildren(fragment);
  output.hidden = false;
  source.hidden = true;
}

function containsBusinessFooter(node: Node): boolean {
  return node instanceof Element && (
    node.matches(footerSelector) || node.matches(sourceSelector) || node.querySelector(footerSelector) !== null
  );
}

let installed = false;

export function installFooterBusinessGroups(): void {
  if (typeof document === 'undefined' || installed) return;
  installed = true;

  const refresh = () => document.querySelectorAll<HTMLElement>(footerSelector).forEach(groupBusinessInfo);
  refresh();
  new MutationObserver(records => {
    if (records.some(record => {
      const target = record.target instanceof Element ? record.target : record.target.parentElement;
      return target?.closest(sourceSelector) ||
        Array.from(record.addedNodes).some(containsBusinessFooter) ||
        Array.from(record.removedNodes).some(containsBusinessFooter);
    })) refresh();
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
}
