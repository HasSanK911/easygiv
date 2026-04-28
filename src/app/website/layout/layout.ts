import { Component } from '@angular/core';
import { Header } from '../../components/header/header';
import { Footer } from '../../components/footer/footer';
import { RouterOutlet } from '@angular/router';

type ThemeWindow = Window &
  Partial<{
    initEasygivTheme: () => void;
    initUlAccordions: () => void;
    initUlProgressbars: () => void;
    syncUlDonateFormDefaults: () => void;
  }>;

@Component({
  selector: 'app-layout',
  imports: [Header, Footer, RouterOutlet],
  templateUrl: './layout.html',
  styleUrl: './layout.css',
})
export class Layout {
  onOutletActivated(): void {
    setTimeout(() => {
      const w = window as ThemeWindow;
      w.initEasygivTheme?.();
      w.initUlAccordions?.();
      w.initUlProgressbars?.();
      w.syncUlDonateFormDefaults?.();
    }, 0);
  }
}
