import { Injectable } from '@angular/core';
import { Timestamp, Firestore, setDoc, addDoc, collection, getDocs, orderBy, query, onSnapshot, docSnapshots, DocumentData, Query, doc, updateDoc, docData, where, deleteDoc, documentId } from '@angular/fire/firestore';
import { Auth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from '@angular/fire/auth';
import * as firebase from 'firebase/app'
import { map, Observable, switchMap } from 'rxjs';


export interface User {
  userID:string;
  email:string;
  fullName:string;
  gender:string;
  imageURL:string;
  yob:number;
}
export interface Message {
  createdAt: Timestamp;
  id:string;
  from:string;
  msg:string;
  fromName:string;
  myMessage:boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  // currentUser = 0;
  constructor(private auth: Auth, private afs: Firestore) { }
public scbtm = false;
  async register({email, password}:{email:any, password:any}) {
    try {
      const user = await createUserWithEmailAndPassword(
        this.auth, 
        email, 
        password
        );
        const userDocRef = doc(this.afs, `users/${this.auth.currentUser?.uid}`)
        return setDoc(userDocRef,{userID:this.auth.currentUser?.uid, email:user.user.email});
        // return addDoc(collection(this.afs, "users"),{userID:this.auth.currentUser?.uid, email:user.user.email});
    } catch(e) {
      return null;
    }

  }

  async login({ email, password}:{email:any, password:any}) {
    try {
      const user = await signInWithEmailAndPassword(
        this.auth, 
        email, 
        password
        );
        return user;
    } catch(e) {
      return null;
    }
  }

  logout() {
    return signOut(this.auth);
  }

  getCurrentUserEmail() {
    return this.auth.currentUser?.email;
  }
  addChatMessage(msg:string, circleId:string) {
    return addDoc(collection(this.afs,'messages'),{
      msg:msg,
      from: this.auth.currentUser?.uid,
      createdAt: Timestamp.now(),
      circleId:circleId
    });
  }

  getChatMessages() {
    // let users: User[] = [];
    // return this.getUsers().pipe(
    //   switchMap(res => {
    //     users = res;
    //     console.log('all users:',users);
    //     return getDocs(query(collection(this.afs, 'messages'), orderBy('createdAt'))) as unknown as Observable<Message[]>;
    //   }),
    //   map((messages: any) => {
    //     for(let m of messages) {
    //       m.fromName = this.getUsersForMsg(m.from, users);
    //       m.myMsg = this.auth.currentUser?.uid === m.from;
    //     }
    //     console.log('all messages:', messages);
    //     return messages;
    //   })
    // )
  }
  // unsubscribe:any;
  messagesUpdated = false;
  async getMessages() {
    let nbrCalls = 0;
    let users: User[] = [];
    users = this.getUsers();
    let messages: Message[] = [];
    let chatMessages: Message[] = [];
    // console.log(messages.length);
    // console.log(nbrCalls);
    const qm = query(collection(this.afs,'messages'), orderBy('createdAt'));
    const unsubscribe = onSnapshot(qm, (querySnapshot) =>{
      nbrCalls++;
      // console.log(nbrCalls);
      // if(nbrCalls<=2) {
        messages.splice(0,messages.length);
        this.messagesUpdated = false;
      querySnapshot.forEach((doc) => {
        this.scbtm = true;
        // console.log('scbtm = true');
        
        let cAt:Timestamp = doc.data()['createdAt'];
        let from:string = doc.data()['from'];
        let msg:string = doc.data()['msg'];
        let id:string = '';
        let fromName:string = this.getUsersForMsg(from, users);
        // m.fromName = this.getUsersForMsg(m.from, users);
        let myMsg:boolean =  this.auth.currentUser?.uid === from;
        let cMsg:Message = {createdAt:cAt,from:from,msg:msg,id:id,fromName:fromName,myMessage:myMsg};
        // console.log(cMsg, messages.length);
        messages.push(cMsg);
        this.messagesUpdated = true;
      });
    // }
    });
    chatMessages = messages;
    // console.log(messages, chatMessages);
    
    // console.log(messages, chatMessages);
    return chatMessages;

  }

  getUsers(){
    let chatUsers: User[] = [];
    const q = query(collection(this.afs,'users'));
    const unsubscribe = onSnapshot(q, (querySnapshot) =>{
      querySnapshot.forEach((doc) => {
        // let id:string = doc.data()['userID'];
        // let eid:string = doc.data()['email'];
        
        // let cUser:User = {uid:id,email:eid};
        // console.log(cUser);
        let cUser:any = doc.data();
        console.log(cUser);
        chatUsers.push(cUser);
      })
    });
    return chatUsers;
   
  }

  async getChatUsers(){
    let chatUsers: any[] = [];
    const q = query(collection(this.afs,'users'));
    await getDocs(q)
    .then((snapshot) => {
      for( let item of snapshot.docs){
        let chatUser = item.data();
        chatUser['userId'] = item.id;
        chatUsers.push(chatUser);
      }
    });
    return chatUsers;

  }

  getUsersForMsg(msgFromId:string, users:User[]) :string {
    // console.log(msgFromId, users);
    for ( let usr of users) {
      // console.log(usr.userID, msgFromId);
      if(usr.userID == msgFromId) {
        let pName:string = usr.fullName + '{' +usr.email +'}';
        return pName;
      }
    }
    return 'noemail';
  }

  getUserProfile() {

    const userDocRef = doc(this.afs, `users/${this.auth.currentUser?.uid}`);
     return docData(userDocRef);
  //   const q = query(collection(this.afs, "users"), where('userID', "==", this.auth.currentUser?.uid ));
  //   getDocs(q)
  //   .then((snapshot) => {
  //     for(let item of snapshot.docs){
  //       return docData(item.ref);
  //     }
  //     return null;
  //  });
  //  return null;
  }

  async updateUserProfile(mProfile:any){

    const userDocRef = doc(this.afs, `users/${this.auth.currentUser?.uid}`);
    console.log(userDocRef,mProfile.fullName,mProfile.gender,mProfile.yob,mProfile.imageURL, mProfile.bgImageURL);
    updateDoc(userDocRef, {
      fullName:mProfile.fullName,
      gender:mProfile.gender,
      yob:mProfile.yob,
      imageURL:mProfile.imageURL,
      bgImageURL:mProfile.bgImageURL
      });

    // const q = query(collection(this.afs, "users"), where('userID', "==", this.auth.currentUser?.uid ));
    // getDocs(q)
    // .then((snapshot) => {
    //   for(let item of snapshot.docs){
    //     updateDoc(item.ref, {
    //       fullName:mProfile.fullName,
    //       gender:mProfile.gender,
    //       yob:mProfile.yob,
    //       imageURL:mProfile.imageURL,
    //       });
    //  }
    // });
  }
  getUid(){
    return this.auth.currentUser?.uid;
  }

  async getCircle(cid:any) {
    const circleDocRef = doc(this.afs, 'socialCircles',cid);
    return docData(circleDocRef);
   }

  async getCircleMembers(cid:any) {
    let members: any[] = [];    
    const q = query(collection(this.afs, "circleMembers"), where('circleId', "==", cid ));
    await getDocs(q)
    .then((snapshot) => {
      for( let item of snapshot.docs){
        let member = item.get('memberId');        
        members.push(member);
      }
    });
    return members;


    // const circleDocRef = doc(this.afs, 'socialCircles',cid);
    // return docData(circleDocRef);
  }
   


   async updateFriends(friends:any)
   {
    friends.forEach(async (element:any) => {
      let members:any[] = [];
        members.push(element.userId);
        members.push(this.auth.currentUser?.uid);
      if(element.action == 'A') {        
        const nDocId = await addDoc(collection(this.afs, "socialCircles"), {
          name:'friend',
          desc:'friend',
          members:members,
          createdBy:this.auth.currentUser?.uid,
          createdAt: Timestamp.now(),
          type:'F'
        });
      
        members.forEach((element:any)=>{
          console.log(element, nDocId.id)
          // const circleMem = doc(this.afs, 'circleMembers');
          addDoc(collection(this.afs,'circleMembers'),{
            circleId:nDocId.id,
            memberId: element      
          });
      
        });
      }
      else {
        await deleteDoc(doc(this.afs, "socialCircles", element.uid));
        const q = query(collection(this.afs, "circleMembers"), where('circleId', "==", element.uid ));
        await getDocs(q)
        .then((snapshot) => {
          for( let item of snapshot.docs){
            deleteDoc(item.ref);
          }
        });
      }
    })
   }

   async getMyFriends() {
    let friendIds:string[] = [];
    let myFriends:any = [];
    const q = query(collection(this.afs, "circleMembers"), where('memberId', "==", this.auth.currentUser?.uid ));
    
    await getDocs(q)
    .then((snapshot) => {
      for( let item of snapshot.docs){
        let cid:string = item.get('circleId');
        console.log(cid);
        friendIds.push(cid);
      }
    console.log(friendIds);
    const q1 = query(collection(this.afs, "socialCircles"),where('type','==','F'), where(documentId(), 'in', friendIds));
    getDocs(q1)
      .then((snapshot) => {        
        for( let item of snapshot.docs){
          let circle:any = {};
          console.log(item.data);
          circle.name = item.get('name');
          circle.desc = item.get('desc');
          circle.members = item.get('members'); 
          circle.uid = item.id;
          myFriends.push(circle);
        }
      });
    });
    console.log(myFriends,myFriends.length);
    return myFriends;
   }

  async getMyCircles() {
    let circleIds:string[] = [];
    let myCircles:any = [];
    const q = query(collection(this.afs, "circleMembers"), where('memberId', "==", this.auth.currentUser?.uid ));
    
    await getDocs(q)
    .then((snapshot) => {
      for( let item of snapshot.docs){
        let cid:string = item.get('circleId');
        console.log(cid);
        circleIds.push(cid);
      }
      console.log(circleIds);
      const q1 = query(collection(this.afs, "socialCircles"),where('type','==','C'), where(documentId(), 'in', circleIds));
      getDocs(q1)
        .then((snapshot) => {          
          for( let item of snapshot.docs){
            let circle:any = {};
            console.log(item.data);
            circle.name = item.get('name');
            circle.desc = item.get('desc');
            circle.members = item.get('members'); 
            circle.uid = item.id;
            myCircles.push(circle);
          }
        });
    });
    console.log(myCircles,myCircles.length);
    return myCircles;
   }

   async deleteCircle(circle: any) {
    await deleteDoc(doc(this.afs, "socialCircles", circle.uid));
    const q = query(collection(this.afs, "circleMembers"), where('circleId', "==", circle.uid ));
    await getDocs(q)
    .then((snapshot) => {
      for( let item of snapshot.docs){
        deleteDoc(item.ref);
      }
    });
    
   }

   
   async updateCircle(circle: any) {
    //`users/${this.auth.currentUser?.uid}`);
    //const curUserProfile:userProfile = userprofile;
    // console.log(mProfile.fullName,mProfile.address,mProfile.email,mProfile.phone,mProfile.gender,mProfile.yob,mProfile.imageURL,mProfile.adult,uid);
    // let members:any[] = [];
    // circle.members.forEach((element: { userId: any; })=>{
    //   let member = element.userId;
    //   members.push(member);
    // });
    const circleDocRef = doc(this.afs, 'socialCircles',circle.uid);
    console.log(circleDocRef,circle);
      await updateDoc(circleDocRef, {
        name:circle.name,
        desc:circle.desc,
        members:circle.members,
      });
      // add code to update circleMembers table for member changes
      //delete all members of this group 
      const q = query(collection(this.afs, "circleMembers"), where('circleId', "==", circle.uid ));
    await getDocs(q)
    .then((snapshot) => {
      for( let item of snapshot.docs){
        console.log(item.ref);
        deleteDoc(item.ref);
      }
    });
      // add new docs for this group
      circle.members.forEach((element: any)=>{
        // const circleMem = doc(this.afs, 'circleMembers');
        addDoc(collection(this.afs,'circleMembers'),{
          circleId:circle.uid,
          memberId: element,
        });
    
      });
   }

   async createNewCircle(circle: any) {
    // let members:any[] = [];
    // circle.members.forEach((element: { userId: any; })=>{
    //   let member = element.userId;
    //   members.push(member);
    // });

    const nDocId = await addDoc(collection(this.afs, "socialCircles"), {
    name:circle.name,
    desc:circle.desc,
    members:circle.members,
    createdBy:this.auth.currentUser?.uid,
    createdAt: Timestamp.now(),
    type:circle.type
  });

  circle.members.forEach((element:any)=>{
    console.log(element, nDocId.id)
    // const circleMem = doc(this.afs, 'circleMembers');
    addDoc(collection(this.afs,'circleMembers'),{
      circleId:nDocId.id,
      memberId: element      
    });

  });
  // myFamily: arrayUnion(nDocId.id)
  // add entries to circleMembers table
  return nDocId.id;
 }

}
// function docs(q: Query<DocumentData>) {
//   throw new Error('Function not implemented.');
// }

