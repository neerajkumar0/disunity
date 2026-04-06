import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { SocialCirclesPage } from './social-circles.page';

const routes: Routes = [
  {
    path: '',
    component: SocialCirclesPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SocialCirclesPageRoutingModule {}
