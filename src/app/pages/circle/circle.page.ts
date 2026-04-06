import { Component, Input, OnInit } from '@angular/core';
// import { EmailType, PhoneType } from '@capacitor-community/contacts';
import { ModalController } from '@ionic/angular';

@Component({
  selector: 'app-circle',
  templateUrl: './circle.page.html',
  styleUrls: ['./circle.page.scss'],
})
export class CirclePage implements OnInit {

  @Input() selectedCircle:any;
  @Input() chatUsers:any[] = [];
  // @Input() email:string  = '';
  members:any[] = [];
  groupMembers:any[] = [];
  invitee:string = '';
  // manualInvites:number =0;
  searchTerm:string = '';
  // @Input() existingCircle = false;
  constructor(private modalCtrl: ModalController) { 
    
  }

  ngOnInit() {
    setTimeout(() => {
    console.log(this.chatUsers);
    // this.members = this.selectedCircle.members;
    //get group member details
    for(let i =0 ; i< this.selectedCircle.members.length; i++){
      for(let j =0; j< this.chatUsers.length; j++){
        if(this.selectedCircle.members[i] == this.chatUsers[j].userId)
        {
          this.groupMembers.push(this.chatUsers[j]);
        }
      }
      
    }
    console.log(this.groupMembers);
    });

  }

  close() {
    this.modalCtrl.dismiss();
    
  }

  save() {
   // console.log(this.family);
   console.log(this.groupMembers, this.members, this.selectedCircle.members);
   this.groupMembers.forEach((element)=>{
    this.members.push(element.userId);
   })
   this.selectedCircle.members = this.members;
   console.log(this.selectedCircle);
    this.modalCtrl.dismiss({circle:this.selectedCircle});
  }

  addContact(contact:any){
    console.log(contact);
    
    let name = contact.fullName;
    let email = contact.email;
    console.log(name, this.groupMembers.indexOf(contact.email));
    // this.guests = this.guests.concat(name," , ");
     if(this.groupMembers.indexOf(contact.email) == -1){
      this.groupMembers.push(contact);
     }  
    console.log(this.groupMembers);

  }

  addMember() {

    // let ct1:any = {
    //   name: {
    //     given: this.invitee,
    //     family: 'kumar',
    //   },
    //   birthday: {
    //     year: 1990,
    //     month: 1,
    //     day: 1,
    //   },
    //   phones: [
    //     {
    //       type: PhoneType.Mobile,
    //       label: 'mobile',
    //       number: '7323068042',
    //     },
    //     {
    //       type: PhoneType.Work,
    //       label: 'work',
    //       number: '7323068042',
    //     },
    //   ],
    //   emails: [
    //     {
    //       type: EmailType.Work,
    //       label: 'work',
    //       address: 'email_neer@yahoo.com',
    //     },
    //   ],
    //   urls: ['example.com'],
    //   contactId:'2'
    // };
    // this.members.push(ct1);
    // this.invitee = '';
    // this.manualInvites += 1;
  }
  
  removeContact(contact:any) {
  
    let i =0;
    this.groupMembers.forEach(element => {
      if (element === contact){
        this.groupMembers.splice(i,1);
      }        
      i++;
    });
    console.log(this.groupMembers);
      
    
  }
  


}
