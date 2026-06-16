import { Component, inject, Input } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule, Location } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-back-button',
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule
  ],
  templateUrl: './back-button.html',
  styleUrl: './back-button.css',
})
export class BackButton {
  private location = inject(Location);

  private router = inject(Router);

  @Input() showText : boolean = true;

  @Input() toolTipText : string = '';

  @Input() fallbackRoute: string = '/home'; 
  @Input() customStyle: { [key: string]: string } = {};



  canGoBackValue : boolean = false;


  goBack() : void {
    // console.log('going back ...');

this.location.back();
    // try {
    //   if(this.canGoBack()) {
    //     this.location.back();
    //     console.log('navigated back using location.back function...');
    //   }
    //   else {
    //     console.log('it is not redirecting to the previous component' , this.fallbackRoute);
    //     this.router.navigate([this.fallbackRoute]);
    //   }
    // }
    // catch(error) {
    //   console.error('error navigating back...' , error);
    //   this.router.navigate([this.fallbackRoute])
    // }
  }


  // canGoBack() : boolean {
  //   return window.history.length > 1;
  // }


    getButtonStyles(): { [key: string]: string } {
    return this.customStyle;
  }
}
