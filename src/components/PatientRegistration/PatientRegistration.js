import React, { Component } from "react";
import { v4 as uuidv4 } from "uuid";
import * as _ from "lodash";
import serialize from "form-serialize";
import swal from '@sweetalert/with-react';
import { withTranslation, Trans } from "react-i18next";
import Grid from "@material-ui/core/Grid";
import Button from "@material-ui/core/Button";
import OnboardingRegistration from "../gettingStarting/OnboardingRegistration";
import { connect } from "react-redux";
import { setLangID, setOnboardPernt } from "../../redux/actions/appActions";
import Services from "../../api/api";
import imgUrl from "../../assets/images/imageUrl.js";
import { withRouter } from "react-router-dom";
import { logError, signInAnonymously } from "../../helpers/auth";
import { auth } from "../../service/firebase";
import OffileDb from '../../config/pouchDB';
import { getLsData, setLsData } from "../../service/lsencryption";

const inputParsers = {
  date(input) {
    const [month, day, year] = input.split("/");
    return `${year}-${month}-${day}`;
  },
  uppercase(input) {
    return input.toUpperCase();
  },
  number(input) {
    return parseFloat(input);
  },
};

let counterArr = [];
let dependentQuesArr = {};
let dependentResponseArr = [];
let dependentQueSet = [];
let userType = '';
let age = '';
let gender = '';
let nearme = null;
let facility = null;
let checkvalidation = true;
let slidercounter = 0;
let Nickname = '';

class SimpleSlider extends Component {
  constructor(props) {
    super(props);
    this.state = {
      questionlist: [],
      isOpened: false,
      isLoading: false,
      lat: '',
      lng: '',
      showSlider: true,
      currentSlide: 0,
      newSlide: 0,
      reintialise: true,
      sliderLng: 0,
      animCssClasses: "animate__animated animate__zoomIn animate__faster",
      headerLogo: imgUrl.logo,
      footerLogo: imgUrl.stoptblogo,
    };
    this.afterChange = this.afterChange.bind(this);
    this.beforeChange = this.beforeChange.bind(this);
    this.handleSubmit = this.handleSubmit.bind(this);
    this.checkMandatory = this.checkMandatory.bind(this);
    this.updatebottomsheet = this.updatebottomsheet.bind(this);
    this.checkDependentMandatory = this.checkDependentMandatory.bind(this);
    this.updateCompletionPer = this.updateCompletionPer.bind(this);
  }

  componentDidMount() {
    counterArr = [];
    dependentQueSet = [];
    dependentQuesArr = {};
    let deviceuuid = getLsData('deviceuuid');
    let userObj = getLsData("obj");
    this.props.setOnboardPernt(0);
    OffileDb.setDatabase()
    //this.getAppLogos();
    this.getCurrentLocation();
    this.getRegistrationForm();
    //this.resetFcmToken();
    // if (deviceuuid && userObj) {
    //   this.props.history.push("/layout");
    // } else {
    //   this.checkUserPresent();
    // }
  }

  // checkUserPresent() {
  //   if (window.cordova) {
  //     var para = {
  //       "communityId": this.props.communityuid,
  //       "serialNumber": window.device.uuid //param.deviceDetails.serialNumber,
  //     }
  //     console.log(para)
  //     Services.checkIfApplicantExists(para).then((res) => {
  //       try{
  //         console.log(res)
  //         if (res && res.data.status == 200) {
  //           setLsData(
  //             "obj",
  //             JSON.stringify({
  //               roleId: res.data.data.roleId,
  //               roleType: res.data.data.roleType,
  //               userId: res.data.data.userId,
  //               userType: res.data.data.userType,
  //             })
  //           );
  //           this.setState({ userPresent: true });
  //           setLsData("deviceuuid", window.device.uuid);
  //         }
  //       }catch(err){
  //         console.log("err::", err)
  //       }
  //     })
  //   }
  // }

  // resetFcmToken() {
  //   if (window.cordova) {
  //     window.FCMPlugin.getToken(function (token) {
  //       setLsData('fcmToken', token);
  //     });
  //   }
  // }

  // getAppLogos() {
  //   var that = this
  //   if (navigator.onLine) {
  //     OffileDb.getData('applogos').then(function (result) {
  //       if (!result.status && result.status != 404) {
  //         let hlogo = result.data.brandingDetails.filter(o => o.tagline == "headerlogo").map(o => o.icon)[0] || imgUrl.logo;
  //         let flogo = result.data.brandingDetails.filter(o => o.tagline == "footerlogo").map(o => o.icon)[0] || imgUrl.stoptblogo;
  //         that.setState({
  //           headerLogo: hlogo,
  //           footerLogo: flogo
  //         });
  //       }
  //     });
  //   }
  // }

  getCurrentLocation() {
    var that = this;
    var options = {
      enableHighAccuracy: true,
      timeout: 5000,
      maximumAge: 0,
    };
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        function (position) {
          that.setState({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            zoom: 13,
          });
        },
        null,
        options
      );

    }
  }

  getRegistrationForm() {
    //this.loadOfflineData()
    if (navigator.onLine) {
      var param = {
        communityId: this.props.communityuid,
        languageId: this.props.langId,
      };
      console.log(param)

      Services.getRegistrationQuestions(param).then((data) => {
        try{
          console.log(data.data.data)
          if (data.data.status == 200) {
            if (data && data.data && data.data.data && data.data.data.length > 0) {
              this.setState({
                questionlist: data.data.data,
                sliderLng: data.data.data.length
              });
              OffileDb.setData('RegistrationForm', data.data.data)
              this.loadOfflineRegDeatils()
            }
          }
          this.setState({
            isLoading: false
          });
        }catch(err){
          console.log("err::", err)
          var errorObj = {
            component: 'PatienceRegistration',
            method: 'getRegistrationForm',
            error: err
          }
          logError(errorObj);
        }
      });
    }
  }

  beforeChange(current, newslide) {
    var len = document.getElementsByClassName("slick-slide").length - 1
    if (len == newslide) {
      this.setState({
        isOpened: true,
        animCssClasses: "invisible",
        showSlider: false,
        currentSlide: current,
        newSlide: newslide,
      });
    } else {
      this.setState({
        isOpened: false,
        currentSlide: current,
        newSlide: newslide,
        showSlider: false,
        animCssClasses: "invisible",
      });
    }

    setTimeout(() => {
      this.setState({
        animCssClasses: "animate__animated animate__zoomIn animate__faster",
      });
    }, 1000);
  }

  updatebottomsheet(i) {
    if (this.props.updatebottomsheet) {
      this.props.updatebottomsheet(i);
    }
  }

  afterChange(current, newslide, slick) {
    this.setState({
      showSlider: true,
      // animCssClasses: 'animate__animated animate__zoomIn animate__faster'
    });

    // setTimeout(() => {
    //   this.setState({
    //     showSlider: true,
    //   });
    // }, 0);
  }

  // circularPertangeCal(current) {
  //   var len = this.state.questionlist.length
  //   var num = 100 / len
  //   this.props.setOnboardPernt(num * current)
  // }

  handleSubmit(event) {
    event.preventDefault();
    checkvalidation = true;
    let questionlist = _.cloneDeep(this.state.questionlist);
    const { t } = this.props;
    const form = event.target;
    var Qtype = ['radio','checkbox','dropdown']
    var str = serialize(form);
    var obj = serialize(form, { hash: true });
    console.log(obj)
    if (Object.keys(obj) && Object.keys(obj).length == 0) {
      // alert(t('Please select option'))
      swal({
        title: t("Please select atleast one option"),
        icon: "warning",
        button: "Ok",
      })
      return;
    }

    let registrationInfo = [];
    questionlist.map(qobj => {

      var questionobj = qobj['questionList'][0]


      console.log(questionobj)

      if (obj[questionobj.questionId]) {
        /*start condition for usertype */
        var qname = questionobj.name.toLowerCase();
        var qtype = questionobj.type.toLowerCase();
        if (qname == "age") {
          age = Qtype.includes(questionobj.type.toLowerCase()) ? questionobj.optionMap[obj[questionobj.questionId]] : obj[questionobj.questionId]
        }
        if (qtype == "nearme") {
          nearme = Qtype.includes(questionobj.type.toLowerCase()) ? questionobj.optionMap[obj[questionobj.questionId]] : obj[questionobj.questionId]
        }
        if (qtype == "facility") {
          facility = Qtype.includes(questionobj.type.toLowerCase()) ? questionobj.optionMap[obj[questionobj.questionId]] : obj[questionobj.questionId]
        }

        if (qname == "gender" || qname == 'sex') {
          gender = Qtype.includes(questionobj.type.toLowerCase()) ? questionobj.optionMap[obj[questionobj.questionId]] : obj[questionobj.questionId]
        }
        
        if (questionobj.name == "usertype" || questionobj.name == 'userrole') {
          let selectedUserType = questionobj.optionMap[obj[questionobj.questionId]]
          userType = selectedUserType;
        }

     
        if (qname == "nickname" || qname == "your profile name") {
          Nickname = Qtype.includes(questionobj.type.toLowerCase()) ? questionobj.optionMap[obj[questionobj.questionId]] : obj[questionobj.questionId]
        }

        /*end condition for usertype */
        if (Array.isArray(obj[questionobj.questionId])) {
          questionobj['response'] = obj[questionobj.questionId]
        } else {
          questionobj['response'] = Qtype.includes(questionobj.type.toLowerCase())? [...new Set(obj[questionobj.questionId].split(','))] : [obj[questionobj.questionId]]
        }

        if (questionobj.isValidation) {
          this.checkValidation(questionobj)
        }

        if (questionobj.dependentQuestionsList && questionobj.dependentQuestionsList.length > 0) {
          this.checkDependentResponsed(questionobj, obj)
        }


        registrationInfo.push(questionobj)
      }
    })

    // if(questionlist.length != Object.keys(obj).length){
    //   swal({
    //     text: t("It seems that you have not filled your registration form entirely Do you want to skip your registration or you wish to fill-up your details")+"?",
    //     icon: "warning",
    //     buttons: {
    //       register: t("register"),
    //       skip: t("skip")
    //     }
    //   }).then((val) => {
    //     if(val == "skip"){
    //       console.log("skip", val)
    //       this.saveApplicantdeatils(registrationInfo, userType, age, gender, Nickname);
    //     }
    //   });
    // }else{
    //   this.saveApplicantdeatils(registrationInfo, userType, age, gender, Nickname);
    // }
    // this.saveApplicantdeatils(registrationInfo, userType, age, gender, Nickname);
    if (this.checkMandatory(questionlist)) {
      this.saveApplicantdeatils(registrationInfo, userType, age, gender, Nickname);
    } else {
      this.updatebottomsheet(false);
      swal({
        text: t("Please fill all mandatory questions"),
        icon: "warning",
        button: t("Ok"),
      }).then((val) => {
        this.updatebottomsheet(true);
        console.log(val);
      });
    }
  }


  checkDependentResponsed(questionobj, obj) {
    if (questionobj.dependentQuestionsList) {
      questionobj.dependentQuestionsList = this.getDependentResponse(questionobj.dependentQuestionsList, questionobj.questionId, obj)
      if (questionobj.dependentQuestionsList) {
        questionobj.dependentQuestionsList.forEach(q => {
          this.checkDependentResponsed(q, obj)
        })

      }
    }
  }

  getDependentResponse(depenArr, parantid, formObj) {
    var arr = []
    depenArr.forEach(obj => {
      if (obj.name == "age") {
        age = obj.optionMap[formObj[obj.questionId]]
      }

      if (obj.name == "gender") {
        gender = obj.optionMap[formObj[obj.questionId]]
      }

      if (obj.type == "nearme") {
        nearme = formObj[obj.questionId]
      }

      if (obj.type == "facility") {
        facility = formObj[obj.questionId]
      }

      if (obj.name == "usertype" || obj.name == 'userrole') {
        let selectedUserType = obj.optionMap[formObj[obj.questionId]]
        userType = selectedUserType;
      }

      var id = obj.questionId
      if (formObj[id] != undefined) {
        //obj.response = [formObj[id]]
        obj.response = obj.type == "checkbox" && typeof formObj[id] == "object" ? formObj[id] : [formObj[id]]
        arr.push(obj)

      } else {
        arr.push(obj)
      }
      if (obj.isValidation) {
        this.checkValidation(obj)
      }
    })
    return arr;
  }

  checkMandatory(questionobj){
    var flag = true;
    let that = this;
    let questionResponse = null;
    let finalarr = []
    questionobj && questionobj.map((obj) => {
      questionResponse = obj.questionList;
      finalarr.push(questionResponse[0])
    })
    console.log(finalarr)
    if (finalarr) {
      for (var i = 0; i < finalarr.length; i++) {
        if (finalarr[i] && finalarr[i].isMandatory && !finalarr[i].response) {
           flag = false;
            break;
        } else if (!that.checkDependentMandatory(finalarr[i])) {
          flag = false;
          break;
        }
      }

    }
    //  else {
    //   flag = false;
    // }
    console.log("flag value>>>",flag)
    return flag;
  }

  checkDependentMandatory(qobj) {
    var flag = true;
    let that = this;
    let val = null;
    if(qobj){
      val = qobj.response;
    }
    if (qobj && val && qobj.dependentQuestionsList && qobj.dependentQuestionsList.length > 0) {
      let fobj = qobj.dependentQuestionsList.filter((o) =>
        o.selectedOption.includes(parseInt(val[0]))
      );
      console.log(fobj)
      if (
        fobj && fobj.length > 0 &&
        fobj[0].isMandatory &&
        fobj[0].response == ""
      ) {
        flag = false;
      } else {
        let questionResponse = [];
        questionResponse.push(fobj[0]);
        for (let i = 0; i < questionResponse.length; i++) {
          if (
            questionResponse[i] &&
            (!questionResponse[i].response)
          ) {
            flag = false;
            break;
          } else if (!that.checkDependentMandatory(questionResponse[i])) {
            flag = false;
            break;
          }
        }
      }
    }
    console.log("dependent mandatory flag",flag)
    return flag;
  }

  checkValidation(questionobj) {
    if (!questionobj.response) {
      checkvalidation = false;
    } else if (questionobj.validations != null && questionobj.validations.length > 0) {
      if (questionobj.validations[0].validationType == "Verify") {
        if (questionobj.validations[0].validationValues[1] != questionobj.response[0]) {
          checkvalidation = false;
        }
      }
    }
  }

  saveApplicantdeatils(registrationInfo, userType, age, gender, Nickname) {
    let channelType = '';
    if(!window.cordova){
      channelType = 'webapp'
    }
    let uuid = uuidv4();
    var geoLocation = this.state.lat != "" && this.state.lat != null ? true : false;
    setLsData("deviceuuid", uuid);
    let healthworkerflag = getLsData('healthworkerflag') ? getLsData('healthworkerflag'): false; 
    let adminobj = getLsData('adminobj') ? getLsData('adminobj') : null
    let params = {
      communicationDetails: {
        fcmId: getLsData('fcmToken'),
        channel: channelType
      },
      communityId: this.props.communityuid,
      deviceDetails: {
        serialNumber: uuid,
      },
      preferredLanguageId: this.props.langId,
      profile: {
        age: age,
        gender: gender,
        nickName: Nickname,
        firstName: Nickname,
        location: {
          coordinates: [this.state.lat, this.state.lng],
          type: "point",
        },
      },
      registrationInfoList: {
        languageId: this.props.langId,
        registrationInfo: registrationInfo
      },
      healthWorkerFlag: healthworkerflag ? healthworkerflag : false,
      healthWorkerId: adminobj != null && adminobj.userId ? adminobj.userId: null,
      geoLocation: geoLocation
    }

    if (checkvalidation) {
      params.userType = userType;
    }

    // if (window.cordova) {
    //   params.deviceDetails['uuid'] = window.device.uuid
    //   params.deviceDetails['cordova'] = window.device.cordova
    //   params.deviceDetails['manufacturer'] = window.device.manufacturer
    //   params.deviceDetails['model'] = window.device.model
    //   params.deviceDetails['platform'] = window.device.platform
    //   params.deviceDetails['serialNumber'] = window.device.uuid
    //   params.deviceDetails['version'] = window.device.version
    //   setLsData("deviceuuid", window.device.uuid);
    // }

    // param.profile = Object.assign({}, obj, param.profile);
    console.log(params)
    if (navigator.onLine) {
      //this.state.userPresent ? this.updateUserData(params) : this.submitApiData(params);
      this.submitApiData(params);
    } else {
      this.saveRegiFormOffline(params)
    }

    if(Nickname) {
      signInAnonymously().then((res) => {
        auth().onAuthStateChanged((user) => {
          if (user) {
            user.updateProfile({
              displayName: Nickname,
            }).then(function (res) {
                console.log("updateProfile res>>", res);
              }).catch(function (error) {
                console.log("updateProfile error>>", error);
              });
          } else {
            console.log("error>>", user);
          }
        });
      }).catch((err) => console.log("err>>>", err));
    }

  }


  submitApiData(params) {
    const {t}=this.props;
    Services.addApplicant(params).then((res) => {
      try{
        if (res.data.status == 200) {
          console.log('res.data>>', res.data)
          setLsData('patientobj', {...res.data.data, id: res.data.data.userId})
          let userid = res.data.data.userId
          swal({
            content:<div>
              <h4>{t('Great You have successfully registered yourself We have sent your unique user id on your mobile number if provided during your registration process Kindly use your unique id for your future reference')} </h4>
              <p className="swalUser">
              {t('Your ID ')}: {userid}
              </p>
              <h4>{t('Kindly make a note of your user id before you start proceeding with the application')} </h4>
            </div>,
            button: t("Ok"),
          }).then((val) => {
            getLsData("surveyentered")==true?this.props.history.push('/layout/patientsurveymenuscreen'):this.props.history.push('/layout/patientmenuscreen')
          });
          // swal({
          //   content:<div>
          //     <h4>{t('Great You have successfully registered yourself We have sent your unique user id on your mobile number if provided during your registration process Kindly use your unique id for your future reference')} </h4>
          //     <p className="swalUser">
          //     {t('Your ID ')}: {userid}
          //     </p>
          //     <h4>{t('Kindly make a note of your user id before you start proceeding with the application')} </h4>
          //   </div>,
          //   buttons:false
          // })
          // .then(()=>{
            
          // })
          
        }
      }catch(err){
        console.log("err::", err)
        var errorObj = {
          component: 'PatienceRegistration',
          method: 'submitApiData',
          error: err
        }
        logError(errorObj);
      }
    }).catch((error) => {
      this.checkUserPresent();
    });;
  }
  // updateUserData(params) {
  //   console.log(params)
  //   params['userId'] = getLsData('obj').userId;
  //   Services.updateApplicant(params).then((res) => {
  //     try{
  //       console.log(res)
  //       if (res.data.status == 200) {
  //         setLsData('obj', JSON.stringify({
  //           roleId: res.data.data.roleId,
  //           roleType: res.data.data.roleType,
  //           userId: res.data.data.userId,
  //           userType: res.data.data.userType,
  //         }))
  //         this.props.history.push("/Thankspage1");
  //       }
  //     }catch(err){
  //       console.log("err::", err)
  //     }
  //   });
  // }

  // updateUserData(params) {
  //   console.log(params)
  //   params['userId'] = getLsData('obj').userId;
  //   Services.updateApplicant(params).then((res) => {
  //     try{
  //       console.log(res)
  //       if (res.data.status == 200) {
  //         setLsData('obj', JSON.stringify({
  //           roleId: res.data.data.roleId,
  //           roleType: res.data.data.roleType,
  //           userId: res.data.data.userId,
  //           userType: res.data.data.userType,
  //         }))
  //         this.props.history.push("/Thankspage1");
  //       }
  //     }catch(err){
  //       console.log("err::", err)
  //     }
  //   });
  // }

  loadOfflineData() {
    var that = this;
    OffileDb.getData('RegistrationForm').then(function (result) {
      if (!result.status && result.status != 404) {
        that.setState({
          questionlist: result.data
        });
        that.loadOfflineRegDeatils()
        that.setState({
          isLoading: false
        });
      }
    });
  }

  saveRegiFormOffline(params) {
    var self = this;
    const { t } = this.props;
    swal({
      title: t("Unstable Internet Connection"),
      text: t("Details saved in offline mode"),
      icon: "success",
      button: t("Ok"),
    }).then((val) => {
      var id = "Applicantdeatils"
      OffileDb.setData(id, params)
      //self.props.history.push("/layout/survey");
    });
  }


  loadOfflineRegDeatils() {
    var that = this;
    OffileDb.getData('Applicantdeatils').then(function (formData) {
      if (!formData.status && formData.status != 404) {
        var questionArr = formData.data.registrationInfoList.registrationInfo
        var questionlist = that.state.questionlist
        questionlist.forEach((element) => {
          var quob = questionArr.filter(obj => obj.questionId == element.questionId)
          if (quob && quob.length > 0) {
            element['response'] = quob[0]['response']
          }
        });
        that.setState({
          questionlist: questionlist,
          sliderLng: questionlist.length
        });
        //that.props.setOnboardPernt(100);
        // swal({
        //   text: t("Offline data synced successfully."),
        //   icon: "success",
        //   button: "Ok",
        // }).then((val) => {
        //   console.log(val)
        // });
      }
    })
  }

  updateCompletionPer(id, val, type) {
    console.log(id, val, type)
    if (!counterArr.includes(id)) {
      counterArr.push(id);
    }
    dependentQuesArr[id] = val;
    this.setState({
      reintialise: true,
    });
    console.log(dependentQuesArr)
    this.showSubmitButton(type)
    this.calcultePercentage()
  }

  calcultePercentage() {
    setTimeout(() => {
      var len = document.getElementsByClassName("questionRow").length
      var counterlen = counterArr.length;
      var avg = 100 / len;
      var per = avg * counterlen;
      this.props.setOnboardPernt(per);
    }, 500);
  }

  // addGuestUser() {
  //   const { t } = this.props;
  //   var geoLocation = this.state.lat != "" && this.state.lat != null ? true : false;
  //   if (navigator.onLine) {
  //     let uuid = uuidv4();
  //     var geoLocation = this.state.lat != "" && this.state.lat != null ? true : false;
  //     setLsData("deviceuuid", uuid);
  //     var param = {
  //       communicationDetails: {
  //         fcmId: getLsData('fcmToken')
  //       },
  //       communityId: this.props.communityuid,
  //       deviceDetails: {
  //         serialNumber: uuid,
  //       },
  //       profile: {
  //         location: {
  //           coordinates: [this.state.lat, this.state.lng],
  //           type: "point",
  //         },
  //       },
  //       preferredLanguageId: this.props.langId,
  //       geoLocation: geoLocation
  //     };
  //     if (window.cordova) {
  //       param.deviceDetails['uuid'] = window.device.uuid
  //       param.deviceDetails['cordova'] = window.device.cordova
  //       param.deviceDetails['manufacturer'] = window.device.manufacturer
  //       param.deviceDetails['model'] = window.device.model
  //       param.deviceDetails['platform'] = window.device.platform
  //       param.deviceDetails['serialNumber'] = window.device.uuid
  //       param.deviceDetails['version'] = window.device.version
  //       setLsData("deviceuuid", window.device.uuid);
  //     }
  //     if (this.state.userPresent) {
  //       this.props.history.push("/Thankspage1");
  //     } else {
  //       Services.addApplicant(param).then((res) => {
  //         try{
  //           if (res.data.status == 200) {
  //             setLsData(
  //               "obj",
  //               JSON.stringify({
  //                 roleId: res.data.data.roleId,
  //                 roleType: res.data.data.roleType,
  //                 userId: res.data.data.userId,
  //                 userType: res.data.data.userType,
  //               })
  //             );
  //             this.props.history.push("/Thankspage1");
  //           }
  //         }catch(err){
  //           console.log("err::", err)
  //         }
  //       }).catch((error) => {
  //         console.log("getRequest err>>", error);
  //         this.checkUserExist()
  //       });
  //     }
  //   } else {
  //     swal({
  //       title: t("Unstable internet connection"),
  //       text: t("please check network connection"),
  //       icon: "success",
  //       button: t("Ok"),
  //     }).then((val) => {
  //     });
  //   }
  // }

  // checkUserExist(param) {
  //   if (window.cordova) {
  //     var para = {
  //       "communityId": this.props.communityuid,
  //       "serialNumber": window.device.uuid //param.deviceDetails.serialNumber,
  //     }
  //     Services.checkIfApplicantExists(para).then((res) => {
  //       try{
  //         if (res && res.data.status == 200) {
  //           setLsData(
  //             "obj",
  //             JSON.stringify({
  //               roleId: res.data.data.roleId,
  //               roleType: res.data.data.roleType,
  //               userId: res.data.data.userId,
  //               userType: res.data.data.userType,
  //             })
  //           );
  //           setLsData("deviceuuid", window.device.uuid);
  //           this.props.history.push("/Thankspage1");
  //         }
  //       }catch(err){
  //         console.log("err::", err)
  //       }
  //     })
  //   }
  // }

  // next() {
  //   this.slider.slickNext();
  // }
  // previous() {
  //   this.slider.slickPrev();
  // }

  showSubmitButton(type) {
    setTimeout(() => {
      var len = document.getElementsByClassName("slick-slide").length - 1
      if (len == this.state.newSlide) {
        this.setState({
          isOpened: true,
        });
      } else {
        // if (type != "checkbox") {
        //   this.next();
        // }
        this.setState({
          isOpened: false,
        });
      }
    }, 500);
  }

  checkdependtquestion(id, val) {
    var quesobj = this.state.questionlist.filter(obj => obj.questionId == id);
    if (quesobj && quesobj.length > 0) {
      if (quesobj[0].dependentQuestion) {
        var dependentQueObj = quesobj[0].dependentQuestion.filter(o => o.selectedOption == val)
        if (dependentQueObj && dependentQueObj.length > 0) {
          if (this.state && this.state.questionlist && this.state.questionlist.length == 1) {
            this.setState({
              reintialise: true,
            });
          }
        }
      }
    }
  }

  getQuestion(element) {
    slidercounter++;
    let values = element.response != undefined ? element["response"][0] : '';
    return <div id={element.questionId} className="questionRow" key={slidercounter}>
      <OnboardingRegistration
        question={element}
        values={values}
        updateCompletionPer={this.updateCompletionPer}
        animCssClasses={this.state.animCssClasses}
        showSlider={this.state.showSlider}
        currentSlide={this.state.currentSlide}
        newSlide={this.state.newSlide}
      ></OnboardingRegistration>
    </div>
  }

  getQuestionSlider() {
    var quslist = [];
    slidercounter = 0;
    dependentQueSet= [];
    this.state.questionlist.map((element) => {
      var elemet = element.questionList[0];
      let values = elemet.response != undefined ? elemet["response"][0] : '';
      quslist.push(this.getQuestion(elemet));
      this.getDependentQuestion(elemet)
    });

    dependentQueSet = dependentQueSet.filter((thing, index, self) =>
      index === self.findIndex((t) => (
        t.key === thing.key
      ))
    )

    quslist.push(...dependentQueSet)
    quslist =  quslist.sort((a,b) => a.key - b.key);
    return quslist;
  }

  getDependentQuestion(element) {
    if (element.dependentQuestionsList && dependentQuesArr[element.questionId]) {
      var dependentQueObj = element.dependentQuestionsList.filter(o => o.selectedOption == dependentQuesArr[element.questionId])
      if (dependentQueObj && dependentQueObj.length > 0) {
        dependentQueObj.map((element2) => {
          dependentQueSet.push(this.getQuestion(element2));
          this.getDependentQuestion(element2)
        })
      }
    }
  }


  render() {
    const settings = {
      dots: true,
      infinite: false,
      speed: 1000,
      slidesToShow: 1,
      swipeToSlide: true,
      adaptiveHeight: true,
      slidesToScroll: 1,
      fade: false,
      afterChange: this.afterChange,
      beforeChange: this.beforeChange,
    };
    const { t } = this.props;
    const Fragment = React.Fragment;

    if (this.state && this.state.questionlist && this.state.questionlist.length > 0) {
      var quslist = this.getQuestionSlider()
    } else {
      quslist = <h5>{t('')}</h5>
    }
    return (
      <div className="patientonboarding-page fulllengthpage selectlangpage">
        <div className="gridcontainer">
          <Grid container spacing={3} className="gridcontainer">
          {/* <Header></Header> */}
            <Grid
              item
              xs={12}
              className="patientsliderdivcontent patientscrollcontent"
            >
              <div className="patientslider-container">
                <form id="registerform" onSubmit={this.handleSubmit}>
                 
                    {quslist}
                
                
                    <Grid container spacing={3} className="">
                      <Grid
                        item
                        xs={12}
                        className="text-center pregistaionsubmit"
                      >
                        <div className="">
                          <Button
                            type="submit"
                            color="primary"
                            disableElevation
                            className="skipbtn w-50percent"
                          >
                            <Trans>
                              <span>{t("Next")} </span>{" "}
                            </Trans>
                          </Button>
                        </div>
                      </Grid>
                    </Grid>
          
                </form>
              </div>
            </Grid>
          </Grid>
        </div>
      </div>
    );
  }
}

const mapStateToProps = (state) => {
  let { storeState } = state;
  console.log(state);
  return {
    templateID: getLsData('templateID') != null ? getLsData('templateID') : storeState.templateID,
    communityuid: storeState.communityId,
    langId: storeState.langId,
  };
};

export default connect(mapStateToProps, { setLangID, setOnboardPernt })(
  withTranslation()(withRouter(SimpleSlider))
);
