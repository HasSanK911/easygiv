import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [RouterOutlet],
  template: `
    <div class="auth-shell">
      <aside class="hero">
        <div class="brand-row">
          <span class="logo-mark" style="width:40px;height:40px;border-radius:10px;background:#f47b29;display:grid;place-items:center;color:#fff;font-weight:800;">E</span>
          <span>Easygiv</span>
        </div>
        <div>
          <h2>Connect generosity with verified need.</h2>
          <p>One platform for donors, beneficiaries and admins — built for trust, transparency and impact across Pakistan.</p>
        </div>
        <div style="font-size:0.85rem;color:#9ca3af;">© {{ year }} Easygiv. All rights reserved.</div>
      </aside>
      <section class="form-wrap">
        <div class="form-inner">
          <router-outlet />
        </div>
      </section>
    </div>
  `,
})
export class AuthLayout {
  year = new Date().getFullYear();
}
