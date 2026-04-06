import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { CirclePageRoutingModule } from './circle-routing.module';

import { CirclePage } from './circle.page';
import { Ng2SearchPipeModule } from 'ng2-search-filter';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    CirclePageRoutingModule,
    Ng2SearchPipeModule
  ],
  declarations: [CirclePage]
})
export class CirclePageModule {}
