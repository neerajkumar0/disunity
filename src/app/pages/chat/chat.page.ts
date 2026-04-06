import { Component, OnInit, ViewChild } from '@angular/core';
import { collection, Firestore, onSnapshot, orderBy, query, Timestamp, where } from '@angular/fire/firestore';
import { Router } from '@angular/router';
import { IonContent, ModalController } from '@ionic/angular';
import { Observable } from 'rxjs';
import { ChatService, Message, User } from 'src/app/services/chat.service';
import { ProfilePage } from '../profile/profile.page';
import { Auth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from '@angular/fire/auth';
import { SocialCirclesPage } from '../social-circles/social-circles.page';

@Component({
  selector: 'app-chat',
  templateUrl: './chat.page.html',
  styleUrls: ['./chat.page.scss'],
})
export class ChatPage implements OnInit {

  // @ViewChild(IonContent)
  // content!: IonContent;
  // @ViewChild(IonContent, { static: false })
  // content!: IonContent;

  @ViewChild('content') content!: IonContent;

  messages:Array<Message> = [];
  newMsg = '';
  currUserEmail:string = '';
  currUserName:string = '';
  chatSize:number = 0;
  profileLoaded = false;
  profile:any;
  chatUsers: User[] = [];
  activeChatCircle = '';
  activeChatName = '';
  myChats:any[] = [];
  autosend = false;
  constructor(
    private authService: ChatService,
    private router:Router,
    private modalCtrl: ModalController,
    private auth: Auth, 
    private afs: Firestore
  ) {
    this.getGroupChatMessages();
   }

 
  ngOnInit() {
    console.log(this.messages);
    // this.getGroupChatMessages();
    console.log(this.messages);
    this.currUserEmail = this.authService.getCurrentUserEmail()!;
    // this.currUserName = this.profile.fullName + '{' + this.profile.email +'}';
    this.authService.getUserProfile().subscribe((data: any) => {
      this.profile = data;
      this.currUserName = this.profile.fullName;
      console.log(this.profile);
      

      this.authService.getMyCircles().then((cdata:any)=>{
        console.log(cdata);
        this.profile.myCircles = cdata;
        console.log(this.profile.myCircles);

        this.authService.getMyFriends().then((fdata:any)=>{
          console.log(fdata);
          this.profile.myFriends = fdata;
          console.log(this.profile.myFriends);

          this.authService.getChatUsers().then((data: any) => {
            this.chatUsers = data;
            console.log(this.chatUsers);
            this.profileLoaded = true;
            setTimeout(()=> {
              console.log(this.chatUsers.length);
            this.updateChatList();
            },1000);
         
          });
          
        });
      });  
    });

    
    // this.authService.unsubscribe();
    // this.content.scrollToBottom();
    // this.scrollToBottomOnInit();
    // if(this.authService.messagesUpdated == true) {
      // this.content.scrollToBottom();
    // }
    console.log('ngOnInit', this.authService.scbtm);
    setTimeout(()=> {
    if(this.authService.scbtm == true){
      this.authService.scbtm = false;
      this.scrollToBottom();        
    }
    }); 
}

updateChatList() {
  this.myChats.splice(0,this.myChats.length);
  this.profile.myCircles.forEach((element: any) => {
    let chat:any;
    chat = element;
    chat.type = 'G';
    this.myChats.push(chat);
  });
  console.log(this.myChats);
  console.log(this.profile.myCircles,this.profile.myFriends, this.profile.myFriends.length, this.profile.myCircles.length);
  for(let i =0; i< this.profile.myFriends.length; i++)
  {
    console.log(this.profile.myFriends[i], this.chatUsers);
    let chat:any;
    chat = this.profile.myFriends[i];
    for(let j =0; j<chat.members.length;j++){
      if(chat.members[j] != this.auth.currentUser?.uid) {
        for(let x =0;x<this.chatUsers.length;x++){
          if(this.chatUsers[x].userID == chat.members[j]){
            chat.type = 'F';
            chat.name = this.chatUsers[x].fullName;
            // chat.uid = chat.members[j];
            this.myChats.push(chat);
            break;
          }
        }
        // let indx = this.chatUsers.indexOf(chat.members[j]);
        // console.log(chat.members[j],indx);
        // if(indx != -1) {
        //   let friend:User = this.chatUsers[this.chatUsers.indexOf(chat.members[j])];
        //   chat.name = friend.fullName;
        //   console.log(friend.fullName);
        //   chat.type = 'F';
        //   this.myChats.push(chat);
        // }

      }
    }

  }
  // this.profile.myFriends.forEach((item: any) => {
  //   console.log(item);
  //   let chat:any;
  //   chat = item;
  //   // console.log(element);
  //   item.members.forEach((member: any) => {
  //     if(member != this.auth.currentUser?.uid) {
  //       let friend:User = this.chatUsers[this.chatUsers.indexOf(member)];
  //       chat.name = friend.fullName;
  //       console.log(friend.fullName);
  //     }
  //   });
  //   // chat.name = element.name;
  //   chat.type = 'F';
  //   this.myChats.push(chat);
  // });
  console.log(this.myChats);
}

openChat(index: number) {
  console.log(this.myChats[index]);
  this.activeChatCircle = this.myChats[index].uid;
  this.activeChatName = this.myChats[index].name;
  this.getGroupChatMessages();
}


  async getMessages() {
    let users: User[] = [];
    users = this.authService.getUsers();
    let messages: Message[] = [];
    console.log(this.activeChatCircle);
    const qm = query(collection(this.afs,'messages'),where('circleId',"==",this.activeChatCircle), orderBy('createdAt'));
    const unsubscribe = onSnapshot(qm, (querySnapshot) =>{

        
        
    messages.splice(0,messages.length);
      querySnapshot.forEach((doc) => {
      
        let cAt:Timestamp = doc.data()['createdAt'];
        let from:string = doc.data()['from'];
        let msg:string = doc.data()['msg'];
        let id:string = '';
        let fromName:string = this.authService.getUsersForMsg(from, users);
        // m.fromName = this.getUsersForMsg(m.from, users);
        let myMsg:boolean =  this.auth.currentUser?.uid === from;
        let cMsg:Message = {createdAt:cAt,from:from,msg:msg,id:id,fromName:fromName,myMessage:myMsg};
        // console.log(cMsg, messages.length);
        messages.push(cMsg);
        
      });
      console.log(this.messages.length,this.chatSize)
    if(this.messages.length != this.chatSize) {
      this.chatSize = this.messages.length;      
      setTimeout(()=>{this.content.scrollToBottom();},200);
      this.content.scrollToBottom();
      console.log(this.messages.length,this.chatSize)
    }
    // }
    });
    return messages;

  }



  onScroll(event:any)
{
  console.log(event);
}
onResize() {
  this.scrollToBottom();
}

urlify(text: string) {
  var urlRegex = /(https?:\/\/[^\s]+)/g;
  return text.replace(urlRegex, function(url) {
    return '<a href="' + url + '">' + url + '</a>';
  })
  // or alternatively
  // return text.replace(urlRegex, '<a href="$1">$1</a>')
}
  getGroupChatMessages()
  {
    // this.authService.getMessages().then((data) =>{
      this.getMessages().then((data) =>{
      this.messages = data;
      // for(let i = 0; i< this.messages.length;i++) {
      //   this.messages[i].msg = this.urlify(this.messages[i].msg);
      //   console.log(this.messages[i].msg);
      // }
      // this.messages.splice(0,this.messages.length);
      // data.forEach(message => {
      //   message.msg = this.urlify(message.msg);
      //   this.messages.push(message);
      // });
      // var html = urlify(text);
      
      // this.scbtm = true;
      console.log('getMessage');
      setTimeout(() => {
        // this.scrollToBottom();
        this.content.scrollToBottom();
    }, 500);
      // this.content.scrollToBottom();
      console.log('getMessage1');
    });
    // this.content.scrollToBottom();
  }
  scrollToBottomOnInit() {
    console.log('scrollToBottomOnInit');
    this.content.scrollToBottom();
  }

  autoSendMsg() {
    this.autosend = !this.autosend;
  }
  sendMessageL() {
    // console.log(this.newMsg.length)
    // let thismsg = this.newMsg;
    // if(thismsg.replace('\n','').length == 0) {
    //   this.newMsg = this.newMsg.replace('\n','');
    // }
    
    // console.log(this.newMsg, this.newMsg.length)
    // if(this.newMsg.length == 0){
    //   console.log(this.newMsg.length);
    // } else 
    if(this.autosend) {
      if(this.newMsg.replace('\n','').length != 0) {
          console.log(this.newMsg.length, this.newMsg);
          this.sendMessage();
      }
    }
    // if(this.newMsg.length > 1){
    //   console.log(this.newMsg)
    //   if(this.autosend) {
    //     this.sendMessage();
    //   }
    // }    
  }
  sendMessage() {
    this.newMsg = this.urlify(this.newMsg);
    this.authService.addChatMessage(this.newMsg, this.activeChatCircle).then(() => {
      this.newMsg = '';
      this.content.scrollToBottom();
    })
  }
  ionViewWillEnter() {
    this.content.scrollToBottom();
  }
  ionViewDidEnter(){
    console.log('ionViewDidEnter');
        setTimeout(()=> {
      if(this.authService.scbtm == true){
        this.authService.scbtm = false;
      this.scrollToBottom();        
      }
    }) 
    // this.content.scrollToBottom();
  }
  scrollToBottom(){
    if (this.content.scrollToBottom) {
      this.content.scrollToBottom();
    }
  }
  ngAfterViewInit() {
    console.log(this.messages.length,this.chatSize)
    if(this.messages.length != this.chatSize) {
      this.chatSize = this.messages.length;
      this.content.scrollToBottom();
    }
  }
  ngAfterViewChecked() { 
    // console.log('ngAfterViewChecked', this.authService.scbtm);  
    // setTimeout(()=> {
    //   if(this.authService.scbtm == true){
    //     this.authService.scbtm = false;
    //     this.content.scrollToBottom();      
    //   }
    // })     
    
   } 
  async logout() {
    await this.authService.logout();
    this.router.navigateByUrl('/',{replaceUrl: true});
  }

  async editProfile() {
    const editProfileModal = await this.modalCtrl.create({
      component: ProfilePage,
      cssClass: 'cal-modal',
      backdropDismiss: false,
      componentProps: {
        profile:this.profile,
        chatUsers:this.chatUsers
      }

    });

  await editProfileModal.present();

  editProfileModal.onDidDismiss().then((result) => {
    console.log(result.data);
    let mProfile:any = { fullName:'',gender:'', yob:0,  imageURL:'' , bgImageURL:''};
    mProfile = result.data.mProfile;
    console.log(mProfile);
    this.profile = mProfile;
    this.authService.updateUserProfile(mProfile);
  });
    // this.router.navigateByUrl('/profile', {replaceUrl:true});
  }



  async mySocialCircles() {
    
    // this.profile.myFamily.forEach((element: string) => {
      console.log(this.profile.myCircles);
    // this.playdateService.deleteUser(element);
    // });
    const mySocialCirclesModal = await this.modalCtrl.create({
      component: SocialCirclesPage,
      backdropDismiss: false,
      componentProps: {
        circles:this.profile.myCircles,
        friends:this.profile.myFriends,
        chatUsers:this.chatUsers,
        email:this.profile.email
      }
      
    });
  
    await mySocialCirclesModal.present();
    
    mySocialCirclesModal.onDidDismiss().then((result) => {
      this.authService.updateFriends(result.data.friends)
      console.log(result);
    });
  }
 

}
