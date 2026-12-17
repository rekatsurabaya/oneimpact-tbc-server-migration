import React, { Component } from "react";
import swal from "sweetalert";
import {withTranslation} from "react-i18next";
import {withStyles} from "@material-ui/core/styles";
import ApiServices from "../../api/api";
import Swal from 'sweetalert2';
import AccountCircleIcon from '@material-ui/icons/AccountCircle';
import Grid from "@material-ui/core/Grid";
import Card from "@material-ui/core/Card";
import CardContent from "@material-ui/core/CardContent";
import { connect } from "react-redux";
// import Attachmentpopup from "./attachmentpopup.js";
import {setLsData, getLsData, removeLsData}  from "../../service/lsencryption";
import { withRouter } from "react-router-dom";
import Questionnaire from '../Services/CassePreviewQuestionnaire';
import OffileDb from '../../config/pouchDB';
import { store, auth, db } from '../../service/firebase'
import moment from 'moment';
import ChatIcon from '@material-ui/icons/Chat';
import { signInAnonymously, logError } from "../../helpers/auth";

const useStyles = (theme) => ({
  formControl: {
    margin: theme.spacing(1),
    minWidth: 120,
    width: "-webkit-fill-available",
  },
  selectEmpty: {
    marginTop: theme.spacing(2),
    backgroundColor: "rgba(0, 0, 0, .02)",
  },
});


class inboxItem extends Component {
  constructor(props) {
    super();
    console.log("super props::", props)
    this.state = {
      profilepic: '',
      serviceDetails: [],
      roomName: '',
      actioncomment: '',
      caseObj: {},
      userObj: {},
      unreadCount: 0
    }

  }

  componentDidMount() {
    console.log("inbox props::", this.props.location);
    this.getProfileDetails();
    console.log("this.props", this.props)
    this.loadCaseForm(getLsData('visitedCasId'));
    this.loadUnreadCount();
  }
  
  loadUnreadCount(){
    let { communityuid } = { ...this.props };
    let visitedCase =  getLsData('visitedCasId');
    let chatroom = `${communityuid}/discussionboard/${visitedCase.caseId}`;
    db.ref(chatroom).on("value", (snapshot) => {
      let unreadCount = 0;
      snapshot.forEach((snap) => {
        var chatNode = {};
        chatNode = snap.val();
        chatNode.key = snap.key;
        if(chatNode.adminunread){
          unreadCount += 1;
        }
      });
      this.setState({
        unreadCount: unreadCount
      });
    });
  }

  loadCaseForm(obj) {
    if (obj.casetype != "offline") {
      this.loadOfflineData(obj)
    } else {
      this.loadOfflieCasePreview(obj)
    }
  }

  loadOfflieCasePreview(obj) {
    this.setState({
      serviceDetails: obj,
      isLoading: false,
    });
  }

  loadCaseApiForm(obj) {
    if (navigator.onLine) {
      var localid = "servicesCaseDetails" + obj.caseId
      var param = {
        "caseId": obj.caseId,
        "languageId": obj.languageId,
        "selectedLanguage": obj.languageId
      }
      this.setState({ isLoading: true });
      ApiServices.getCaseDetailsForService(param).then((res) => {
        try {
          if (res.status == 200) {
            this.setState({
              serviceDetails: res.data.data,
              isLoading: false,
            });
            OffileDb.setData(localid, res.data.data)
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'inboxItem',
            method: 'loadCaseApiForm',
            error: err
          }
          logError(errorObj);
        }
      });
    }
  }

  loadOfflineData(obj) {
    const { t } = this.props;
    var that = this
    var id = "servicesCaseDetails" + obj.caseId
    that.loadCaseApiForm(obj)
    // OffileDb.getData(id).then(function (result) {
    //   console.log(result)
    //   if (result.status && result.status == 404) {
    //     if (!navigator.onLine) {
    //       swal({
    //         text: t("Offline data is not available"),
    //         icon: "success",
    //         button: t("Ok"),
    //       }).then((val) => {
    //         that.props.history.push("/layout/services");
    //       });
    //     } else {
    //       that.loadCaseApiForm(obj)
    //     }
    //   } else {
    //     that.setState({
    //       serviceDetails: result.data,
    //       isLoading: false
    //     });
    //   }
    // });
  }

  getProfileDetails(){
    var param = {
      "communityId": this.props.communityuid,
      "userId": getLsData('visitedCasId').id
    }
    ApiServices.getUserProfile(param,'slowinternet').then((res) => {
      if (res.status == 200 && res.data && res.data.data) {
        console.log("getUserProfile",res.data.data);
        let age = 0;
        let name = '';
        let ncdNumber = '';
        if(res && res.data && res.data.data && res.data.data.registrationInfoList && res.data.data.registrationInfoList.registrationInfo){
          let registrationInfo = res.data.data.registrationInfoList.registrationInfo;
          console.log("registrationInfo", registrationInfo)
          registrationInfo.forEach(element => {
            if (element.questionId == 329) {
              name = element.response[0];
            }
            if (element.questionId == 319) {
              age = element.response[0];
            }
            if (element.questionId == 330) {
              ncdNumber = element.response[0];
            }
          });
          this.setState({
            profilepic: res.data.data.profile.avtaar,
            phonenumber: res.data.data.profile.phoneNumber,
            name: name,
            age: age,
            ncdNumber: ncdNumber
          })
        }
      }
    });
  }

  addNewRoom(name, member) {
    console.log("rooms", name, member)
    store.collection("0af5b9b6bd80899082419998cb3bf18b").doc(name).set({
      name: name,
      members: []
    })
      .then(function () {
        console.log("Document successfully written!");
      })
      .catch(function (error) {
        console.error("Error writing document: ", error);
      });
  }

  callPhoneNumber(){
    const {t} = this.props;
    var that = this;
    var userPhone = '';
    if(this.state.serviceDetails && this.state.serviceDetails.userRegistrationResponseList && this.state.serviceDetails.userRegistrationResponseList[4] && this.state.serviceDetails.userRegistrationResponseList[4].responseList){
      var userDetails = this.state.serviceDetails.userRegistrationResponseList.filter(obj => obj.questionId == 321);
      userPhone = userDetails[0].responseList[0];
      setLsData("userPhone", userPhone);
    }
    // console.log(" this.state.serviceDetails;",  userPhone)
    // if(window.plugins && window.plugins.CallNumber && userPhone != null){
    //   window.plugins.CallNumber.callNumber((res) => { console.log("succes", res) }, (res) => { console.log("err", res) }, userPhone, true);
    // }else{
    //   swal({
    //     text: t("Phone number not available"),
    //     icon: "warning",
    //     button: t("Ok"),
    //   }).then((val) => {

    //   });
    // }
    var userId = getLsData('obj').userId;
    let alertroom = `${"0af5b9b6bd80899082419998cb3bf18b"}/mobilealert/`; //cases
    let susers = getLsData('visitedCasId');
    let callingRoom = 'admin-' +  getLsData('visitedCasId').id;
    let fcmToken = getLsData('fcmToken');
    this.addNewRoom(callingRoom)

    //Send push notification to patient
    var pushNotiParmas = {
      to: susers.fcmId,
      title: "Voice Call Room",
      message: "Please join the voice call",
      page: '/layout/grpcall',
      applicant: { id: susers.id },
      senderObj: { id: userId, fcmId: fcmToken },
      // msgid: Math.floor(Math.random() * (10000 - 1) + 1),
      chatType: 'peer',
      callingRoom: callingRoom,
    }
    ApiServices.sendPushNotification(pushNotiParmas);
  
    // Send inapp-alert to patient
    let data = {
      title: "Voice Call Room",
      body: "Please join the voice call",
      page: "/layout/grpcall",
      timestamp: Date.now(),
      userid: userId,
      systemuid: '',
      read: 0,
      applicant: { id: susers.id },
      chatType: 'peer',
      callingRoom: callingRoom,
      senderObj: { id: userId, fcmId: ''},
    };
    var newPostKey = db.ref().child(alertroom).push().key;
    data.msgid = newPostKey;

    var updates = {};
    updates[alertroom + susers.id + '/' + newPostKey] = data;

    db.ref().update(updates);

    that.props.history.push({
        pathname: "/layout/grpcall",
        roomname:  getLsData('visitedCasId')
      }
    )
  }

  Validate(element){
    console.log("Validate");
    const {t} = this.props;
    (async () => {

      const { value: text } = await Swal.fire({
        input: t('textarea'),
        inputLabel: t('Message'),
        inputPlaceholder: t('Type your message here'),
        inputAttributes: {
          'aria-label': 'Type your message here'
        },
        showCancelButton: true
      })
      if (text) {
        this.setState({
          actioncomment: text
        })
        console.log(text,this.state.actioncomment)
        this.ValidateCase();
      }     
      })()
  }

  Decline(element){
    console.log("Decline");
    const {t} = this.props;
    (async () => {

      const { value: text } = await Swal.fire({
        input: t('textarea'),
        inputLabel: t('Message'),
        inputPlaceholder: t('Type your message here'),
        inputAttributes: {
          'aria-label': 'Type your message here'
        },
        showCancelButton: true
      })
      if (text) {
        this.setState({
          actioncomment: text
        })
        console.log(text,this.state.actioncomment)
        this.DeclineCase();
      }     
      })()
  }

  Resolve(element){
    console.log("Resolve");
    const {t} = this.props;
    (async () => {

      const { value: text } = await Swal.fire({
        input: t('textarea'),
        inputLabel: t('Message'),
        inputPlaceholder: t('Type your message here'),
        inputAttributes: {
          'aria-label': 'Type your message here'
        },
        showCancelButton: true
      })
      if (text) {
        this.setState({
          actioncomment: text
        })
        console.log(text,this.state.actioncomment)
        this.ResolveCase();
      }     
      })()
  }

  ResolveCase() {
    const { t } = this.props;
    let visitedCase = getLsData('visitedCasId');
    console.log("resolveCase", this.props);
    var params = {
      communityId: this.props.communityuid,
      caseSetId: visitedCase.caseId,
      caseStatus: {
        "caseResponderEmail": "",
        "caseResponderId": getLsData("obj").userId,
        "caseResponderRoleType": getLsData("obj").roleType,
        "caseStatusResponse": {
          "comments": this.state.actioncomment
        },
        id: 3,
        status: "Resolved"
      }
    };
    console.log("resolveCase>>", params);
    ApiServices.ChangeCaseStatusForService(params).then((res) => {
      try {
        if (res.data.status == 200) {
          console.log("res::", res);

          // send bell notification
          var userid = visitedCase.id;
          var alertData = {
            page: '/layout/services',
            body: `Case Id #${params.caseSetId} has been ${params.caseStatus.status}. ${this.state.actioncomment}`,
            title: '',
            applicantID: getLsData("obj").userId,
            caseId: params.caseSetId,
            fcmId: visitedCase.fcmId
          }
          this.sendMobileAlert(alertData, userid, params.caseStatus.status);

          Swal.fire(
            t('Resolved Successfully')
          ).then((result) => {
            if (result.isConfirmed) {
              this.props.history.goBack();
            }
          })
        }
      } catch (err) {
        console.log("err::", err)
        var errorObj = {
          component: 'inboxItem',
          method: 'ResolveCase',
          error: err
        }
        logError(errorObj);
      }
    });
  }

  sendMobileAlert(options, userId, status){
    let alertroom = `${this.props.communityuid}/mobilealert/${userId}`;
    let data = { ...options, read: 0, timestamp: Date.now() };
    let newPostKey = db.ref().child(alertroom).push().key;
    data.msgid = newPostKey;
    let updates = {};
    updates[alertroom + "/" + newPostKey] = data;
    db.ref().update(updates);

    // send device notification
    var pushNotiParmas = {
      to: options.fcmId,
      title: '',
      message: options.body,
      page: options.page,
      applicant: options.applicantID,
      senderObj: { id: getLsData("obj").userId, imgsrc: '', fcmId: getLsData('fcmToken') ? getLsData('fcmToken') : '' },
      msgid: newPostKey,
      chatType: status,
      caseId: options.caseId
    }
    ApiServices.sendPushNotification(pushNotiParmas);

  };

  DeclineCase() {
    const { t } = this.props;
    let visitedCase = getLsData('visitedCasId');
    console.log("declineCase", this.props);
    var params = {
      communityId: this.props.communityuid,
      caseSetId: visitedCase.caseId,
      caseStatus: {
        "caseResponderEmail": "",
        "caseResponderId": getLsData("obj").userId,
        "caseResponderRoleType": getLsData("obj").roleType,
        "caseStatusResponse": {
          "comments": this.state.actioncomment
        },
        id: 4,
        status: "Declined"
      }
    };
    console.log("declineCase>>", params);
    ApiServices.ChangeCaseStatusForService(params).then((res) => {
      try {
        if (res.data.status == 200) {
          console.log("res::", res);

          // send bell notification
          var userid = visitedCase.id;
          var alertData = {
            page: '/layout/services',
            body: `Case Id #${params.caseSetId} has been ${params.caseStatus.status}. ${this.state.actioncomment}`,
            title: '',
            applicantID: getLsData("obj").userId,
            caseId: params.caseSetId,
            fcmId: visitedCase.fcmId
          }
          this.sendMobileAlert(alertData, userid, params.caseStatus.status);

          Swal.fire(
            t('Declined Successfully')
          ).then((result) => {
            if (result.isConfirmed) {
              this.props.history.goBack();
            }
          })
        }
      } catch (err) {
        console.log("err::", err)
        var errorObj = {
          component: 'inboxItem',
          method: 'DeclineCase',
          error: err
        }
        logError(errorObj);
      }
    });
  }

  ValidateCase() {
    const { t } = this.props;
    let visitedCase = getLsData('visitedCasId');
    console.log("validateCase", this.props, visitedCase);
    var params = {
      communityId: this.props.communityuid,
      caseSetId: visitedCase.caseId,
      caseStatus: {
        "caseResponderEmail": "",
        "caseResponderId": getLsData("obj").userId,
        "caseResponderRoleType": getLsData("obj").roleType,
        "caseStatusResponse": {
          "comments": this.state.actioncomment
        },
        id: 8,
        status: "Validated"
      }
    };
    console.log("validateCase>>", params);
    ApiServices.ChangeCaseStatusForService(params).then((res) => {
      try {
        if (res.data.status == 200) {
          console.log("res::", res);

          // send bell notification
          var userid = visitedCase.id;
          var alertData = {
            page: '/layout/services',
            body: `Case Id #${params.caseSetId} has been ${params.caseStatus.status}. ${this.state.actioncomment}`,
            title: '',
            applicantID: getLsData("obj").userId,
            caseId: params.caseSetId,
            fcmId: visitedCase.fcmId
          }
          this.sendMobileAlert(alertData, userid, params.caseStatus.status);

          Swal.fire(
            t('Validated Successfully')
          ).then((result) => {
            if (result.isConfirmed) {
              this.props.history.goBack();
            }
          })

        }
      } catch (err) {
        console.log("err::", err)
        var errorObj = {
          component: 'inboxItem',
          method: 'ValidateCase',
          error: err
        }
        logError(errorObj);
      }
    });
  }

  gotoChat(user) {
    // this.props.caseobj['chatType'] = 'peer';
    console.log("user>>", user, this.props);
    this.props.history.push({
      pathname: "/layout/InboxAdminChat",
      state: {
        caseObj: getLsData('visitedCasId'),
        userObj: getLsData('visitedCasId'),
        chatType: 'peer',
      }
    });
  }

  intiateClientChat() {
    console.log("intiateClientChat");
    // props.caseobj['chatType'] = 'peer';
    let user = auth().currentUser
    console.log("user>>", user);
    if (user != null) {
      this.gotoChat(user);
    } else {
      signInAnonymously().then((res) => {
        auth().onAuthStateChanged((user) => {
          console.log("onAuthStateChanged>>", user);
          if (user) {
            this.gotoChat(user);
          } else {
            console.log("error>>", user);
          }
        });
      })
        .catch((err) => console.log("err>>>", err));
    }
  }

  render() {
    const { classes } = this.props;
    const { t } = this.props;
    const { templateID } = this.props;
    const { location } = { ...this.props };
    const state = getLsData('visitedCasId');
    let currentSlide = getLsData('inboxCurrentslide') ? getLsData('inboxCurrentslide') : 'allServics';
    console.log("this.props.location", this.props.location);
    // if(this.props.location && this.props.location.state && this.props.location.state.currentslide){
    //   currentSlide = this.props.location.state.currentslide;
    // }
    
    return (
      <div className="inbox-page">
        {
          templateID == 1 && (
            <div className="backgroundivholder">
              <div className="bgdiv1">
                <div class="welcometopcurve">
                  <svg data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
                    <path d="M600,112.77C268.63,112.77,0,65.52,0,7.23V120H1200V7.23C1200,65.52,931.37,112.77,600,112.77Z" class="shape-fill"></path>
                  </svg>
                </div>
              </div>
              <div className="bgdiv2"></div>
            </div>
          )
        }
        <div className="case-info-container">
          {/* <div className="case-title">This is the red alert case. Respond immediately by calling or messaging the user.</div> */}
          <div className="CardImg">
            {
              this.state.profilepic ? (
              <div className="img-avatar">
                  <img className="case-avatar" src={this.state.profilepic} />
              </div> 
              ) : (
                <div className="img-avatar">
                  <AccountCircleIcon className="fallbackimg"/>
                </div>
              )
            }
              <Card className="case-info">
                
                <CardContent>
                  <div>
                    <span className="label">Name: </span>
                    <span className="value">{this.state.name ? this.state.name : 'Anonymous'}</span>
                  </div>
                  {/* <div>
                    <span className="label">Age: </span>
                    <span className="value">{this.state.age}</span>
                  </div> */}
                  {/* <div>
                    <span className="label">Ncd number: </span>
                    <span className="value">{this.state.ncdNumber}</span>
                  </div> */}
                  <div>
                    <span className="label">Applicant ID: </span>
                    <span className="value">{state.id}</span>
                  </div>
                  <div>
                    <span className="label">Case ID: </span>
                    <span className="value">{state.caseId}</span>
                  </div>
                  <div>
                    <span className="label">Date: </span>
                    <span className="value">{moment(state.date).format('DD/MM/YYYY h:mm a')}</span>
                  </div>
                  {/* <div>Channel: {state.channel ? state.channel : 'Mobile App' }</div> */}
                </CardContent>
              </Card>
          </div>  
          <div className="question-preview disabled">
          { this.state.serviceDetails && this.state.serviceDetails.questionResponse ? (
            this.state.serviceDetails.questionResponse.map((Obj) => {
              return <Questionnaire question={Obj} />;
            })) : ''
          }
          </div>
          <Grid
              container
              spacing={2}
              className="gridcontainer"
            >
              <Grid item xs={12} >
                {/* <div className="call-btn" onClick={() => this.callPhoneNumber()}><CallIcon></CallIcon></div> */}
                {
                  currentSlide == "allServics" ? (
                    <div className='case-list-labels inboxitem'>
                      <span className="blue-bg" onClick={() => this.Validate()}>{t('Validate')}</span>
                      {/* <span className="green-bg" onClick={() => this.Resolve()}>{t('Resolve')}</span> */}
                      <span className="red-bg" onClick={() => this.Decline()}>{t('Decline')}</span>
                      <span className="red-bg chat-bg" onClick={() => this.intiateClientChat()}>
                       <ChatIcon></ChatIcon>{t('Message')}
                       <span className="unreadCount">{this.state.unreadCount}</span>
                      </span>
                    </div>
                  ) : (
                    currentSlide == "ValidatedServices" ? (
                      <div className='case-list-labels inboxitem'>
                      <span className="green-bg" onClick={() => this.Resolve()}>{t('Resolve')}</span>
                      <span className="red-bg" onClick={() => this.Decline()}>{t('Decline')}</span>
                      <span className="red-bg chat-bg" onClick={() => this.intiateClientChat()}>
                       <ChatIcon></ChatIcon>{t('Message')}
                       <span className="unreadCount">{this.state.unreadCount}</span>
                      </span>
                    </div>
                    ) : ('')
                  )
                }
              </Grid>
          </Grid>
        </div>
      </div>
    )
  }
}

const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    templateID: getLsData('templateID') != null ? getLsData('templateID') : storeState.templateID,
    communityuid: storeState.communityId,
    langId: storeState.langId,
    componentbgcolor: storeState.componentbgcolor,
    FacilityStateValue: storeState.FacilityStateValue,
    RegionStateValue: storeState.RegionStateValue,
  };
};

let newInboxItem = withStyles(useStyles)(withTranslation()(inboxItem));
const routeInboxItem = withRouter(newInboxItem);
export default connect(mapStateToProps, {})(routeInboxItem);
