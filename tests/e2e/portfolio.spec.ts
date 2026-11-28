import { test, expect, type Page } from '@playwright/test';

async function sampleScroll(page: Page, limit: number) {
  return page.evaluate(async duration => {
    const positions: number[] = [];
    let stable = 0;
    let settledAt = 0;
    const start = performance.now();
    while (performance.now() - start < duration) {
      await new Promise(requestAnimationFrame);
      const y = Math.round(scrollY);
      stable = positions.length > 3 && y === positions[positions.length - 1] ? stable + 1 : 0;
      if (stable === 6 && !settledAt) settledAt = performance.now() - start;
      positions.push(y);
    }
    return { distinct: new Set(positions).size, settledAt };
  }, limit);
}
for (const width of [320, 375, 768, 1024, 1440]) {
  test(`conteúdo, recursos e layout em ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Matheus');
    await expect(page.locator('#projetos article')).toHaveCount(4);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    expect(overflow).toBe(false);
    const projectsLink = width < 768
      ? page.locator('.hero-cta')
      : page.getByRole('navigation').getByRole('link', { name: 'Projetos', exact: true });
    await projectsLink.click();
    await expect(page).toHaveURL(/#projetos$/);
    await expect(page.locator('details')).toHaveCount(0);
    await expect(page.locator('#twinpulse .contributions li').first()).toBeVisible();
    await expect(page.locator('.project-list > *').first()).toHaveAttribute('id', 'twinpulse');
    for (const photo of await page.locator('.photo img').all()) { await photo.scrollIntoViewIfNeeded(); await expect.poll(() => photo.evaluate(image => (image as HTMLImageElement).complete && (image as HTMLImageElement).naturalWidth > 0), { timeout: 15000 }).toBe(true); }
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.screenshot({ path: test.info().outputPath(`portfolio-${width}.png`), fullPage: true });
    expect(errors).toEqual([]);
  });
}
test('mobile usa o CTA sem menu e adapta fotos, cards e fechamento', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('navigation')).toHaveCount(0);
  const cta = page.locator('.hero-cta');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(cta).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#projetos$/);
  await expect(page.locator('.has-media .project-grid > .project-visual:last-child')).toHaveCount(3);
  const photos = await page.locator('.working-section__background, .recognition-photo .photo').evaluateAll(elements =>
    elements.map(element => ({
      width: element.getBoundingClientRect().width,
      aspectRatio: getComputedStyle(element.parentElement!.matches('.recognition-photo') ? element.parentElement! : element).aspectRatio,
      fade: getComputedStyle(element, '::after').backgroundImage,
    }))
  );
  expect(photos).toHaveLength(2);
  expect(photos[0].width).toBe(375);
  expect(photos[0].fade).toContain('linear-gradient');
  expect(photos[1]).toEqual(photos[0]);
  const closing = await page.locator('.closing-statement').boundingBox();
  expect(closing!.height).toBeLessThan(200);
  await expect(page.locator('.footer-watermark:visible text')).toHaveText(['MATHEUS', 'GALDINO']);
});
test('rolagem é mais longa quanto maior a distância; movimento reduzido salta', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.keyboard.press('Escape');
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('smooth');

  await page.locator('.hero-cta').click();
  const cta = await sampleScroll(page, 1800);
  expect(cta.distinct).toBeGreaterThan(10);
  expect(cta.settledAt).toBeGreaterThan(600);
  expect(cta.settledAt).toBeLessThan(1800);
  await expect.poll(() => page.locator('#projetos').evaluate(section => {
    const offset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
    return Math.abs(section.getBoundingClientRect().top - offset);
  })).toBeLessThan(2);

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.getByRole('navigation').getByRole('link', { name: 'Como trabalho', exact: true }).click();
  const nav = await sampleScroll(page, 3800);
  expect(nav.distinct).toBeGreaterThan(10);
  expect(nav.settledAt).toBeGreaterThan(cta.settledAt + 500);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.getByRole('navigation').getByRole('link', { name: 'Projetos', exact: true }).click();
  const reduced = await sampleScroll(page, 600);
  expect(reduced.distinct).toBeLessThanOrEqual(2);
  expect(reduced.settledAt).toBeLessThan(300);
});

test('prefere movimento reduzido e preserva os detalhes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto');
  await page.waitForTimeout(2100);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await expect(page.getByRole('link', { name: 'Explorar protótipo' })).toHaveCount(0);
});

test('identidade do Hero e contraste no contato', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);

  expect(await page.evaluate(() => document.fonts.check('500 16px "JetBrains Mono"'))).toBe(true);
  await expect(page.locator('body')).toHaveCSS('font-family', /DM Sans Variable/);
  await expect(page.locator('#hero-title')).toHaveCSS('font-family', /JetBrains Mono/);
  await expect(page.locator('#projetos')).toBeVisible();
  await expect(page.locator('.hero-description')).toHaveCSS('font-family', /DM Sans Variable/);
  await expect(page.locator('.name-first')).toHaveCSS('color', 'rgb(255, 255, 255)');
  await expect(page.locator('.name-last')).toHaveCSS('color', 'rgb(244, 92, 40)');
  await expect(page.locator('.hero-scroll')).toHaveCount(0);
  await page.waitForTimeout(2800);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await expect(page.locator('.hero-cta')).toBeVisible();
  const projectsLink = page.getByRole('navigation').getByRole('link', { name: 'Projetos', exact: true });
  await projectsLink.hover();
  await expect(projectsLink).toHaveCSS('color', 'rgb(244, 92, 40)');
  await expect(projectsLink).toHaveCSS('text-decoration-line', 'none');
  const heroCta = page.locator('.hero-cta');
  await heroCta.hover();
  await expect(heroCta).toHaveCSS('background-color', 'rgb(244, 92, 40)');
  await expect(heroCta).toHaveCSS('text-decoration-line', 'none');
  await expect(heroCta).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, -2)');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(heroCta).toHaveCSS('transform', 'none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.screenshot({ path: test.info().outputPath('hero-final.png') });

  const heroNameTop = await page.locator('#hero-title').evaluate(element => element.getBoundingClientRect().top);
  expect(heroNameTop).toBeLessThan(220);

  const linkedIn = page.locator('.contact-links-row a').filter({ hasText: 'LinkedIn' });
  await linkedIn.scrollIntoViewIfNeeded();
  await expect.poll(async () => {
    await linkedIn.hover();
    return linkedIn.evaluate(element => getComputedStyle(element).color);
  }).toBe('rgb(244, 92, 40)');
});

test('temas das seções alternam entre escuro e claro', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const backgrounds = await page.evaluate(() => {
    const color = (selector: string) => getComputedStyle(document.querySelector(selector)!).backgroundColor;
    return {
      hero: color('.hero-full > .photo'),
      proof: color('.proof-strip'),
      projects: color('.featured-projects'),
      work: color('.working-section'),
      achievements: color('.recognition-section'),
      closing: color('.closing-statement'),
      footer: color('.hebbia-footer'),
    };
  });
  expect(backgrounds).toEqual({
    hero: 'rgb(0, 0, 0)',
    proof: 'rgb(255, 255, 255)',
    projects: 'rgb(0, 0, 0)',
    work: 'rgb(0, 0, 0)',
    achievements: 'rgb(0, 0, 0)',
    closing: 'rgb(255, 255, 255)',
    footer: 'rgb(0, 0, 0)',
  });
});

test('conquistas permanece estática, sem transições antes ou depois', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);

  expect(await page.locator('main section[data-st-01]')).toHaveCount(0);
  for (const selector of ['#projetos', '#trabalho', '#conquistas', '.closing-statement']) {
    expect(await page.locator(selector).getAttribute('data-st-01')).toBeNull();
  }

  const styles = await page.evaluate(() => {
    const conquistas = document.querySelector<HTMLElement>('#conquistas')!;
    const closing = document.querySelector<HTMLElement>('.closing-statement')!;
    const after = getComputedStyle(conquistas, '::after');
    const transform = new DOMMatrix(getComputedStyle(closing).transform);
    return {
      afterContent: after.content,
      afterHeight: after.height,
      revealVar: getComputedStyle(conquistas).getPropertyValue('--st-reveal-y').trim(),
      closingPosition: getComputedStyle(closing).position,
      closingY: transform.m42,
      trabalhoHeight: Math.round(document.querySelector<HTMLElement>('#trabalho')!.getBoundingClientRect().height),
      closingType: parseFloat(getComputedStyle(closing.querySelector('h2')!).fontSize),
    };
  });

  expect(styles.afterContent).toBe('none');
  expect(styles.afterHeight).toBe('auto');
  expect(styles.revealVar).toBe('');
  expect(styles.closingPosition).toBe('relative');
  expect(styles.closingY).toBe(0);
  expect(styles.trabalhoHeight).toBeGreaterThanOrEqual(899);
  expect(styles.closingType).toBe(64);
  await expect(page.locator('.closing-headline')).toHaveCSS('font-family', /DM Sans Variable/);
});

test('a proof strip aparece após a aproximação e a página volta à hero', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const hero = page.locator('#inicio');
  await expect(hero.getByRole('link', { name: 'Conheça mais sobre mim' })).toHaveAttribute('href', '#projetos');
  await expect(hero).not.toContainText('TwinPulse');
  const result = await hero.evaluate(async element => {
    const animations = element.getAnimations({ subtree: true });
    await Promise.all(animations.map(animation => animation.finished));
    return { names: animations.map(animation => (animation as CSSAnimation).animationName), y: scrollY };
  });
  expect(result.names).toEqual(['hero-portrait-zoom']);
  expect(result.y).toBe(0);
  await expect(page.locator('#destaques')).toBeInViewport({ ratio: .9 });
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});

test('a entrada por âncora conserva a posição de leitura', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await page.keyboard.press('Escape');
  await page.locator('#inicio').evaluate(hero => {
    hero.getAnimations({ subtree: true }).forEach(animation => animation.finish());
  });
  await page.clock.runFor(2000);
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.goto('/#projetos');
  await expect.poll(() => page.locator('#projetos').evaluate(section => {
    const offset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
    return Math.abs(section.getBoundingClientRect().top - offset);
  })).toBeLessThan(2);
  const position = await page.evaluate(() => scrollY);
  await page.clock.runFor(6000);
  expect(Math.abs(await page.evaluate(() => scrollY) - position)).toBeLessThan(2);
});

test('Trading Bot não exibe ilustrações de criptomoedas', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#crypto');
  await expect(page.locator('#crypto .bitcoin-floats')).toHaveCount(0);
  await expect(page.locator('#crypto img[src*="bitcoin"], #crypto img[src*="ethereum"], #crypto img[src*="solana"]')).toHaveCount(0);
});

test('Campus, fotos, contatos e vídeo sob demanda', async ({ page }) => {
 await page.goto('/');
 await page.keyboard.press('Escape');
 await expect(page.getByRole('heading', { name: 'TEAjudo', exact: true })).toHaveCount(0);
 await expect(page.locator('#projetos')).toContainText('BeeThere');
 await expect(page.locator('#beethere video')).toHaveCount(0);
 const play = page.getByRole('button', { name: 'Reproduzir apresentação do BeeThere' });
 await play.click();
 const videoPreview = page.getByRole('dialog', { name: 'apresentação do BeeThere' });
 await expect(videoPreview.locator('video')).toBeVisible();
 await page.keyboard.press('Escape');
 await expect(videoPreview).toBeHidden();
 await expect(play).toBeFocused();
 await expect(page.locator('#beethere video')).toHaveCount(0);
 const expand = page.getByRole('button', { name: 'Ampliar tela do TwinPulse' });
 await expand.scrollIntoViewIfNeeded();
 await expand.focus();
 await page.keyboard.press('Enter');
 const imagePreview = page.getByRole('dialog', { name: 'Tela do TwinPulse' });
 await expect(imagePreview.getByRole('img')).toBeVisible();
 await imagePreview.getByRole('button', { name: 'Fechar visualização' }).click();
 await expect(expand).toBeFocused();
 await expect(page.locator('#contato a').first()).toHaveAttribute('href','mailto:matheus.galdino.souza@ccc.ufcg.edu.br');
 await expect(page.locator('.footer-watermark:visible text').first()).toHaveCSS('font-family', /Bowlby One SC/);
 await expect(page.locator('.motion-control')).toHaveCount(0);
 await expect(page.getByRole('link',{name:/currículo/i})).toHaveCount(0);
 for (const photo of await page.locator('.photo img').all()) { await photo.scrollIntoViewIfNeeded(); await expect.poll(() => photo.evaluate(image => (image as HTMLImageElement).complete && (image as HTMLImageElement).naturalWidth > 0), { timeout: 15000 }).toBe(true); }
 const photos = await page.locator('.photo img').evaluateAll(images => images.every(image => (image as HTMLImageElement).complete && (image as HTMLImageElement).naturalWidth > 0));
 expect(photos).toBe(true);
 await expect(page.locator('.working-section__background source[type="image/webp"]')).toHaveAttribute('srcset', '/media/optimized/campus-equipe-6766.webp');
 const backgroundSrc = await page.locator('.working-section__background img').evaluate(image => (image as HTMLImageElement).currentSrc);
 expect(backgroundSrc).toContain('campus-equipe-6766.webp');
 const heroMask = await page.locator('.hero-full').evaluate(element => getComputedStyle(element, '::after').backgroundImage);
 const workMask = await page.locator('.working-section').evaluate(element => getComputedStyle(element, '::after').backgroundImage);
 expect(workMask).not.toBe(heroMask);
 expect(workMask).toContain('rgba(0, 0, 0, 0.96)');
});



test('cards do desktop empilham e o último permanece encaixado', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#crypto');
  const cards = page.locator('.project-list > *');
  await expect(cards).toHaveCount(4);
  await expect(cards.first()).toHaveAttribute('id', 'twinpulse');
  await expect.poll(async () => cards.evaluateAll(nodes => new Set(nodes.map(node => Math.round(node.getBoundingClientRect().height))).size)).toBe(1);
  await expect(page.locator('.project-list')).toHaveAttribute('data-stack', '');
  const positions = await cards.last().evaluate(async card => {
    const inset = parseFloat(getComputedStyle(card).top);
    const arrival = scrollY + card.getBoundingClientRect().top - inset;
    const tops = [];
    for (const offset of [0, 80, 160]) {
      window.scrollTo({ top: arrival + offset, behavior: 'instant' });
      await new Promise(requestAnimationFrame);
      tops.push(card.getBoundingClientRect().top);
    }
    return { inset, tops };
  });
  for (const top of positions.tops) expect(Math.abs(top - positions.inset)).toBeLessThan(2);
  await expect(page.locator('.featured-projects > .container')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('#crypto')).toHaveCSS('position', 'relative');
  await page.setViewportSize({ width: 375, height: 700 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.locator('.project-list')).not.toHaveAttribute('data-stack', '');
});

test('card ultrapassado ganha sombra progressiva', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#crypto');
  const crypto = page.locator('#crypto');
  const shade = () => crypto.evaluate(el => parseFloat(getComputedStyle(el).getPropertyValue('--card-shade')) || 0);
  await expect.poll(shade).toBeLessThan(0.2);
  const overlap = await crypto.evaluate(card => {
    const incoming = document.querySelector('#whatsapp')!;
    return scrollY + incoming.getBoundingClientRect().top -
      parseFloat(getComputedStyle(card).top) - card.getBoundingClientRect().height;
  });
  await page.evaluate(top => window.scrollTo({ top, behavior: 'instant' }), overlap - 12);
  await expect.poll(shade).toBe(0);
  await page.evaluate(top => window.scrollTo({ top, behavior: 'instant' }), overlap + 20);
  await expect.poll(shade).toBeGreaterThan(0.03);
  await page.locator('#whatsapp').evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
  await expect.poll(shade).toBeGreaterThan(0.9);
  expect(Number(await crypto.evaluate(el => getComputedStyle(el, '::after').opacity))).toBeGreaterThan(0.9);

  await page.locator('#beethere').evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
  for (const [id, brightness] of [['twinpulse', .35], ['crypto', .5], ['whatsapp', .65], ['beethere', 1]] as const) {
    await expect.poll(() => page.locator(`#${id}`).evaluate(el =>
      Number(getComputedStyle(el).filter.match(/brightness\(([^)]+)\)/)?.[1])
    )).toBeCloseTo(brightness, 1);
  }

  await page.locator('#crypto').evaluate(el => {
    const section = el.closest('#projetos')!;
    window.scrollTo({ top: scrollY + section.getBoundingClientRect().top, behavior: 'instant' });
  });
  await expect(page.locator('#twinpulse')).toHaveCSS('filter', 'brightness(1)');
});

test('laptop mantém a tela e a base alinhadas enquanto a imagem carrega', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  let releaseImage = () => {};
  const waitForImage = new Promise<void>(resolve => { releaseImage = resolve; });
  await page.route('**/*15-50-15.png', async route => {
    await waitForImage;
    await route.continue();
  });
  await page.goto('/#projetos', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => document.fonts.ready);
  const laptop = page.locator('.laptop-frame');
  const layout = () => laptop.evaluate(frame => {
    const screen = frame.querySelector('.laptop-screen')!.getBoundingClientRect();
    const deck = frame.querySelector('.laptop-deck')!.getBoundingClientRect();
    return { screenHeight: screen.height, deckOffset: deck.top - screen.bottom, deckHeight: deck.height };
  });
  const before = await layout();
  expect(before.screenHeight).toBeGreaterThan(0);
  expect(before.deckHeight).toBeGreaterThan(0);
  expect(before.deckOffset).toBe(0);
  releaseImage();
  await laptop.locator('.laptop-display img').evaluate(image => (image as HTMLImageElement).decode());
  expect(await layout()).toEqual(before);
});

for (const width of [375, 1440]) {
  test(`retrato mantém o enquadramento em ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/#inicio');
    const portrait = page.locator('#inicio .photo img');
    const scale = await portrait.evaluate(image => getComputedStyle(image).getPropertyValue('--hero-photo-scale').trim());
    expect(Number(scale)).toBeGreaterThan(1);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(portrait).toHaveCSS('scale', scale);
    await expect(portrait).toHaveCSS('animation-name', 'none');
    await expect(page.locator('.closing-headline .char')).toHaveCount(0);
  });
}

test.describe('rolagem por toque', () => {
  test.use({ hasTouch: true, viewport: { width: 375, height: 812 } });

  test('permite ler o meio de um card alto e sair da pilha', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Escape');
    await page.locator('#crypto .contributions').evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await expect(page.locator('#crypto')).toHaveCSS('position', 'relative');
    await expect(page.locator('#crypto .contributions')).toBeInViewport();
    await page.locator('#closing-line').evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await expect(page.locator('#closing-line')).toBeInViewport();
    await expect(page.locator('html')).toHaveCSS('scroll-snap-type', 'none');
  });
});
