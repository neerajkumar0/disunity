import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { LoadingController, AlertController } from '@ionic/angular';
import { ChatService } from 'src/app/services/chat.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage implements OnInit {

 credentials= {} as FormGroup ;

 
  constructor(
    private fb: FormBuilder,
    private loadingController: LoadingController,
    private alertController: AlertController,
    private authService: ChatService,
    private router: Router
  ) {
   }

  get email() {
    return this.credentials.get('email');
  }

  get password() {
    return this.credentials.get('password');
  }
  ngOnInit() {
    console.log('onInit Login');
    this.credentials = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    })
    
  }
async register() {
  console.log('register');
    if(this.credentials.valid) {
    const loading = await this.loadingController.create();
    await loading.present();
    const user = await this.authService.register(this.credentials.value);

    await loading.dismiss();

    if (user) 
      console.log(user);
      this.router.navigateByUrl('/chat', {replaceUrl:true});
    } else {
      this.showAlert('Registration failed', 'Please try again|');
    }
  }

async login() {
    console.log('Login');
    if(this.credentials.valid) {
    const loading = await this.loadingController.create();
    await loading.present();
    const user = await this.authService.login(this.credentials.value);
    await loading.dismiss();

    if (user) {
      // this.authService.userState = 2;
      this.router.navigateByUrl('/chat', {replaceUrl:true});
     console.log(user.user.email);
    } else {
      this.showAlert('Login failed', 'Please try again|');
    }
  }
  }

  async showAlert(header:string, message:string) {
    const alert = await this.alertController.create({
      header,
      message,
      buttons: ['OK'],
    });
  await alert.present();

  }


}
