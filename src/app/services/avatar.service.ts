import { Injectable } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import { doc, docData, Firestore, getDoc, updateDoc } from '@angular/fire/firestore';
import { ref, Storage , getDownloadURL, uploadString} from '@angular/fire/storage';
import { Photo,  } from '@capacitor/camera';
import { setDoc } from '@firebase/firestore';
import { ChatService } from './chat.service';


@Injectable({
  providedIn: 'root'
})
export class AvatarService {

  userProfile:any;
  constructor(
    private auth:Auth,
    private firestore: Firestore,
    private storage: Storage,
    private authService: ChatService,

  ) { }

  getUserProfile() {
    const userDocRef = doc(this.firestore, `users/${this.auth.currentUser?.uid}`);
    return docData(userDocRef);
  }

  async uploadImage(cameraFile: Photo, type:string) {
    const user = this.auth.currentUser;
    let path:string = '';
    if(type == 'P') {
      path = `uploads/${this.auth.currentUser?.uid}/profile.png`;
    }
    else if(type == 'B') {
      path = `uploads/${this.auth.currentUser?.uid}/background.png`;
    }
    
    const storageRef = ref(this.storage, path);

    try {
      await uploadString(storageRef, <string>cameraFile.base64String, 'base64');
      const imageUrl = await getDownloadURL(storageRef);
      return imageUrl; 
    }catch(e){
      return null;
    }

  }
}