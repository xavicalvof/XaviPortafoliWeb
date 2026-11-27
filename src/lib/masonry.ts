import { onPage, onLeave } from './lifecycle';

let cleanup: (() => void)[] = [];
onLeave(() => {
  cleanup.forEach((dispose) => dispose());
  cleanup = [];
});

onPage(() => {
  document
    .querySelectorAll<HTMLElement>('.work-grid, .services-grid, .detail-images')
    .forEach((grid) => {
      const cards = Array.from(grid.children) as HTMLElement[];
      let frame = 0;
      let previousWidth = 0;
      const layout = () => {
        frame = 0;
        const styles = getComputedStyle(grid);
        const columnGap = parseFloat(styles.columnGap) || 0;
        const rowGap = parseFloat(styles.rowGap) || 0;
        const columns =
          Number(
            styles.getPropertyValue('--masonry-columns') ||
              styles.getPropertyValue('--portfolio-columns'),
          ) || 1;
        const width = grid.clientWidth;
        const columnWidth = (width - (columns - 1) * columnGap) / columns;
        const bottoms = Array<number>(columns).fill(0);
        grid.dataset.masonry = '';
        // Keep DOM and keyboard order; place each successive card in the first free column.
        cards.forEach((card) => {
          const column = bottoms.indexOf(Math.min(...bottoms));
          card.style.transform = `translate(${column * (columnWidth + columnGap)}px, ${bottoms[column]}px)`;
          bottoms[column] += card.getBoundingClientRect().height + rowGap;
        });
        grid.style.height = `${Math.max(0, ...bottoms) - (cards.length ? rowGap : 0)}px`;
      };
      const schedule = () => {
        if (!frame) frame = requestAnimationFrame(layout);
      };
      const observer = new ResizeObserver((entries) => {
        if (
          entries.some(
            (entry) =>
              entry.target !== grid ||
              entry.contentRect.width !== previousWidth,
          )
        ) {
          previousWidth = grid.getBoundingClientRect().width;
          schedule();
        }
      });
      observer.observe(grid);
      cards.forEach((card) => observer.observe(card));
      layout();
      cleanup.push(() => {
        observer.disconnect();
        cancelAnimationFrame(frame);
      });
    });
});
