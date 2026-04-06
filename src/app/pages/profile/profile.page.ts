import { AlertController, LoadingController, ModalController } from '@ionic/angular';
import { Camera } from '@capacitor/camera';
import { Component, OnInit , NgModule, Input} from '@angular/core';
import { CameraDirection, CameraResultType, CameraSource } from '@capacitor/camera/dist/esm/definitions';
import { ChatService } from 'src/app/services/chat.service';
import { Firestore } from '@angular/fire/firestore';
import { AvatarService } from 'src/app/services/avatar.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
})
export class ProfilePage implements OnInit {
  @Input() profile:any;
  imagePath = '';
  bgImagePath = '/assets/wall.jpg';
  
  constructor(   
    // private firestore: Firestore,
    // private storage: Storage,
    private authService: ChatService,
    private avatarService: AvatarService,
    private loadingController: LoadingController,
    private alertController: AlertController,
    private modalCtrl: ModalController) { 

    }

  ngOnInit() {
    if(this.profile.imageURL){
      this.imagePath= this.profile.imageURL;
    }
    if(this.profile.bgImageURL){
      this.bgImagePath = this.profile.bgImageURL;
    }
  }

  async changeImage() {
    const image = await Camera.getPhoto({
      quality: 90,
      allowEditing: true,
      resultType:CameraResultType.Base64,
      width: 270,
      height: 330,
      source: CameraSource.Photos, //Camera, Photos or prompt
    });
 
    if (image) {
      const loading = await this.loadingController.create();
      await loading.present();
      const result = await this.avatarService.uploadImage(image, 'P');
      loading.dismiss();
      this.imagePath = result!;
      this.profile.imageURL = result!;
      if(!result) {
        const alert = await this.alertController.create({
          header: 'Upload failed',
          message: 'There was a problem uploading your avatar.',
          buttons: ['OK'],
        });
        await alert.present();
      }
    }


  }

  async selectBackgroundImage() {
    const image = await Camera.getPhoto({
      quality: 90,
      allowEditing: true,
      resultType:CameraResultType.Base64,
      width: 270,
      height: 330,
      source: CameraSource.Photos, //Camera, Photos or prompt
    });
 
    if (image) {
      const loading = await this.loadingController.create();
      await loading.present();
      const result = await this.avatarService.uploadImage(image,'B');
      loading.dismiss();
      this.bgImagePath = result!;
      this.profile.bgImageURL = result!;
      if(!result) {
        const alert = await this.alertController.create({
          header: 'Upload failed',
          message: 'There was a problem uploading your avatar.',
          buttons: ['OK'],
        });
        await alert.present();
      }
    }


  }
save() {
   let mProfile:any = {};
   mProfile.imageURL = this.profile.imageURL;
   mProfile.bgImageURL = this.profile.bgImageURL;
   mProfile.fullName = this.profile.fullName;
   mProfile.gender = this.profile.gender;
   mProfile.yob = this.profile.yob;
   console.log(mProfile);
   this.modalCtrl.dismiss({mProfile});
  }

close() {
    this.modalCtrl.dismiss();

  }

}
