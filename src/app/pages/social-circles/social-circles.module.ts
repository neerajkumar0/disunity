import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { SocialCirclesPageRoutingModule } from './social-circles-routing.module';

import { SocialCirclesPage } from './social-circles.page';
import { Ng2SearchPipeModule } from 'ng2-search-filter';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    SocialCirclesPageRoutingModule,
    Ng2SearchPipeModule
  ],
  declarations: [SocialCirclesPage]
})
export class SocialCirclesPageModule {}
