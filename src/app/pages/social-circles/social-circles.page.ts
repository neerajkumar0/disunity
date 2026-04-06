import { Component, Input, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { CirclePage } from '../circle/circle.page';
import { ChatService } from 'src/app/services/chat.service';
import { AvatarService } from 'src/app/services/avatar.service';
import { Capacitor } from '@capacitor/core';

@Component({
  selector: 'app-social-circles',
  templateUrl: './social-circles.page.html',
  styleUrls: ['./social-circles.page.scss'],
})

export class SocialCirclesPage implements OnInit {

  @Input() circles:any[]  = [];
  @Input() friends:any[]  = [];
  @Input() chatUsers:any[]  = [];
  @Input() email:string  = '';
  // myFamily:any[] = [];
  viewTitle = 'My Social Circles';
  //family:any = [];
  searchTerm:string = '';
  myFriends:any[] = [];
  myContacts:any[] = [];


  ngOnInit() {
    // this.myFriends = this.friends;

  }

 
  close() {
    this.modalCtrl.dismiss();
    
  }

  save() {
   // console.log(this.family);
  //  let myFriends:any[] = [];
  //  this.friends.forEach((element) => {
  //   myFriends.push(element);
  //   myFriends.
  //  })
    this.modalCtrl.dismiss({friends:this.myFriends});
  }


  constructor( 
    private modalCtrl: ModalController,
    private authService: ChatService,) {
    // private playdateService: PlaydateService) { 
    
    //console.log(this.selectedEvent);
    
  }

  removeFriend(contact:any) {
    this.friends.splice(this.friends.indexOf(contact),1);
    let friend = contact;
    friend.action = 'R';
    if(this.myFriends.indexOf(contact)== -1) {
      this.myFriends.push(friend);
    }
    else{
      this.myFriends[this.myFriends.indexOf(contact)].action = 'R';
    }
  }
  addFriend(contact:any) {
    this.friends.push(contact);
    let friend = contact;
    friend.action = 'A';
    if(this.myFriends.indexOf(contact)== -1) {
      this.myFriends.push(friend);
    }
    else{
      this.myFriends[this.myFriends.indexOf(contact)].action = 'A';
    }
  }
  
  
 async editCircle(circle:any){

  console.log(circle);
    // open profile modal
    const editCircleModal = await this.modalCtrl.create({
      component: CirclePage,
      cssClass: 'cal-modal1',
      backdropDismiss: false,
      componentProps: {
        selectedCircle:circle,
        chatUsers:this.chatUsers,
      }
      
    });
  
    await editCircleModal.present();
    
    editCircleModal.onDidDismiss().then((result) => {
      console.log(result.data.circle); 
      this.authService.updateCircle(result.data.circle);
      console.log(this.circles);
    });
    
  }

  deleteCircle(circle:any){
    this.authService.deleteCircle(circle);
    this.circles.splice(this.circles.indexOf(circle.uid),1);
  }

 
  async addNewCircle() {
    let cid:any;
    console.log(this.circles);
    let newCircle:any = {name:'',
    desc:'',
    members:[],
    uid:cid,
    type:'C'
    };
    newCircle.members.push(this.chatUsers[this.chatUsers.indexOf(this.email)]);

    const addNewCircleModal = await this.modalCtrl.create({
      component: CirclePage,
      cssClass: 'cal-modal1',
      backdropDismiss: false,
      componentProps: {
        selectedCircle:newCircle,
        chatUsers:this.chatUsers
      }
      
    });
  
    await addNewCircleModal.present();
    console.log(this.circles);
    addNewCircleModal.onDidDismiss().then((result) => {
      this.authService.createNewCircle(result.data.circle).then((circleId)=>{
        newCircle = result.data.circle;
        newCircle.uid = circleId;
        console.log(newCircle);
        // newCircle.uid = circleId;
        this.circles.push(newCircle);
      });
    });
  }

}
