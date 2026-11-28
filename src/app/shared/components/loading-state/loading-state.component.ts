import { Component, input } from '@angular/core';

type LoadingLayout = 'inline' | 'cards' | 'rows' | 'detail' | 'program' | 'form';

@Component({
  selector: 'app-loading-state',
  standalone: true,
  template: `
    <div class="fp-loading" [attr.data-layout]="layout()">
      <div class="fp-loading-caption" role="status">
        <span class="fp-activity" aria-hidden="true"></span>
        <span>{{ label() }}</span>
      </div>
      @switch (layout() === 'program' ? 'detail' : layout()) {
        @case ('cards') {
          <div class="fp-placeholder-grid" aria-hidden="true">
            @for (card of [1, 2, 3]; track card) {
              <div class="fp-placeholder-tile">
                <div class="fp-placeholder-media"></div>
                <div class="fp-placeholder-lines"><i></i><i></i></div>
              </div>
            }
          </div>
        }
        @case ('rows') {
          <div class="fp-placeholder-rows" aria-hidden="true">
            @for (row of [1, 2, 3]; track row) {
              <div class="fp-placeholder-row"><i></i><i></i></div>
            }
          </div>
        }
        @case ('detail') {
          <div aria-hidden="true">
            <div class="fp-placeholder-title"><i></i><i></i></div>
            <div class="fp-placeholder-detail">
              @if (layout() === 'program') {
                <div class="fp-placeholder-rows">
                  @for (row of [1, 2, 3, 4, 5]; track row) {
                    <div class="fp-placeholder-row"><i></i><i></i></div>
                  }
                </div>
              } @else {
                <div class="fp-placeholder-media"></div>
              }
              <div class="fp-placeholder-rows">
                @for (row of [1, 2, 3]; track row) {
                  <div class="fp-placeholder-row"><i></i><i></i></div>
                }
              </div>
            </div>
          </div>
        }
        @case ('form') {
          <div class="fp-placeholder-form" aria-hidden="true">
            @for (field of [1, 2, 3, 4]; track field) {
              <div><i></i><i></i></div>
            }
          </div>
        }
      }
    </div>
  `,
})
export class LoadingStateComponent {
  readonly label = input.required<string>();
  readonly layout = input<LoadingLayout>('inline');
}
