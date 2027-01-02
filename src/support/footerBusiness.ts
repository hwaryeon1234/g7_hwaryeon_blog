const footerSelector = '.mg-footer-business';
const sourceSelector = '.mg-footer-business-source';

const fieldLabels = [
  ['상호', '대표', '사업자등록번호', '통신판매업 신고번호', '주소', '호스팅 서비스 제공자', '전화', '이메일'],
  ['Company', 'Representative', 'Business registration No.', 'Mail-order business No.', 'Address', 'Hosting provider', 'Phone', 'Email'],
  ['商号', '代表者', '事業者登録番号', '通信販売業届出番号', '住所', 'ホスティングサービス提供者', '電話', 'メール'],
];

const rows = [
  [0, 1, 2, 3], // Registration
  [4, 5],       // Address and hosting
  [6, 7],       // Contact
];

function groupBusinessInfo(footer: HTMLElement): void {
  const source = footer.querySelector<HTMLElement>(sourceSelector);
  const output = footer.querySelector<HTMLElement>('.mg-footer-business-groups');
  if (!source || !output) return;

  // The commerce plugin owns the original landmark. Leave it in place so G7 can update it.
  const landmark = source.querySelector('[role="contentinfo"]');
  const fields = Array.from(landmark?.firstElementChild?.children ?? []);
  const labels = fieldLabels.find(labels =>
    fields.length > 0 && fields.every(field => labels.includes(field.firstElementChild?.textContent?.trim() ?? '')),
  );

  if (!labels || fields.some(field => !field.matches('span') || !field.children[1]?.matches('span'))) {
    output.replaceChildren();
    output.hidden = true;
    source.hidden = false;
    return;
  }

  const pairs = new Map<string, HTMLElement>();
  for (const field of fields) {
    const label = field.children[0].textContent?.trim() ?? '';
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
    pairs.set(label, pair);
  }

  const fragment = document.createDocumentFragment();
  for (const positions of rows) {
    const list = document.createElement('dl');
    list.className = 'mg-footer-business-row';
    for (const position of positions) {
      const pair = pairs.get(labels[position]);
      if (pair) list.append(pair);
    }
    if (list.childElementCount > 0) fragment.append(list);
  }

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
