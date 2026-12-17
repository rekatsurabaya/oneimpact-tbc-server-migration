import React, { Component } from "react";
import { v4 as uuidv4 } from "uuid";
import * as _ from "lodash";
import serialize from "form-serialize";
import swal from "sweetalert";
import ApiServices from "../../api/api";
import { withTranslation, Trans } from "react-i18next";
import Grid from "@material-ui/core/Grid";
import Button from "@material-ui/core/Button";
import OnboardingRegistration from "./OnboardingRegistration";
import { connect } from "react-redux";
import { setLangID, setOnboardPernt } from "../../redux/actions/appActions";
import Services from "../../api/api";
import imgUrl from "../../assets/images/imageUrl.js";
import {withRouter } from "react-router-dom";
import { signInAnonymously, logError } from "../../helpers/auth";
import { auth } from "../../service/firebase";
import WifiOffIcon from '@material-ui/icons/WifiOff';
import Header from "./Header";
import OffileDb from '../../config/pouchDB';
import {setLsData, getLsData, removeLsData}  from "../../service/lsencryption";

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

let dependentQuesArr = {};
let dependentResponseArr = [];
let dependentQueSet = [];
let userType = '';
let age = '';
let nearme = null;
let facility = null;
let gender = '';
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
      getHospitalname: [],
      getRegionName: [],
      hospitalId: 0,
      regionvalue: null,
      questions: [],
      hospitalname: "",
      hospitaladdress: "",
      sliderLng: 0,
      animCssClasses: "animate__animated animate__zoomIn animate__faster",
      headerLogo: imgUrl.logo,
      footerLogo: imgUrl.stoptblogo,
      compleperc: 0
    };
    this.afterChange = this.afterChange.bind(this);
    this.beforeChange = this.beforeChange.bind(this);
    this.handleSubmit = this.handleSubmit.bind(this);
    this.checkMandatory = this.checkMandatory.bind(this);
    this.checkDependentMandatory = this.checkDependentMandatory.bind(this);
    this.updateCompletionPer = this.updateCompletionPer.bind(this);
    this.handlechange = this.handlechange.bind(this);
    this.handleRegionChange = this.handleRegionChange.bind(this);
    this.calcultePercentage = this.calcultePercentage.bind(this);
    this.updatebottomsheet = this.updatebottomsheet.bind(this);
    this.syncOnlineData = this.syncOnlineData.bind(this);
    this.getFacilityList = this.getFacilityList.bind(this);
    this.getRegionList = this.getRegionList.bind(this);
    this.setProfileCompletion=this.setProfileCompletion.bind(this);
    this.getUserDetail = this.getUserDetail.bind(this)
  }

  componentDidMount() {
    dependentQueSet = [];
    dependentQuesArr = {};
    let deviceuuid = getLsData('deviceuuid');
    let userObj = getLsData('obj');
    this.props.setOnboardPernt(0);
    OffileDb.setDatabase()
    this.getAppLogos();
    this.getCurrentLocation();
    this.getFacilityList();
    this.getRegionList();
    this.getRegistrationForm();
    this.resetFcmToken();
    this.calcultePercentage()
    if (deviceuuid && userObj) {
      this.props.history.push("/layout");
    } else {
      this.checkUserPresent();
    }
  }

  checkUserPresent() {
    if(navigator.onLine){
    let deviceuuid = getLsData('deviceuuid');
    //if (window.cordova) {
      var para = {
        "communityId": this.props.communityuid,
        "serialNumber": window.cordova ? window.device.uuid : deviceuuid  //param.deviceDetails.serialNumber,
      }
      console.log(para)
      Services.checkIfApplicantExists(para).then((res) => {
        try {
          console.log(res);
          if (res && res.data.status == 200) {
            setLsData(
              "obj",
              {
                roleId: res.data.data.roleId,
                roleType: res.data.data.roleType,
                userId: res.data.data.userId,
                userType: res.data.data.userType,
              }
            );
            this.setState({ userPresent: true });
            this.getUserDetail()
            setLsData('deviceuuid',  window.device.uuid);
          }
        } catch (err) {
          console.log("err::", err);
          var erroObj = {
            communityuid: this.props.communityuid,
            component: 'OnboardingRegVertical',
            method: 'checkUserPresent',
            error: err
          }
          logError(erroObj);
        }
      })
    //}
  }
}

    //to get regions list data
    getRegionList() {
      var param = {
        communityId: this.props.communityuid,
      };
      console.log("regionlistparams>>", param);
      if (navigator.onLine) {
        ApiServices.getRegionListForNearmeByCommunityId(param).then((res) => {
          try {
            console.log("getRegionListForNearmeByCommunityId", res);
            if (res.data && res.data != "null" && res.data.status == 200) {
              this.setState({
                getRegionName: res.data.data,
              });
            }
          } catch (err) {
            console.log("err::", err);
            var erroObj = {
              communityuid: this.props.communityuid,
              component: 'OnboardingRegVertical',
              method: 'getRegionList',
              error: err
            }
            logError(erroObj);
          }
        });
      }
    }
  
    //to get facility list data
    getFacilityList() {
      let self = this;
      let arr = [];
      var commid = self.props.communityuid;
      // if (navigator.geolocation) {
        // navigator.geolocation.getCurrentPosition(function (position) {
        //   console.log("position:", position);
        //   arr = [position.coords.latitude, position.coords.longitude];
        //   console.log("arr::", arr);
          var param = {
            communityId: commid,
            region: self.state.regionvalue,
          };
          console.log("nearmesearchparams::", param);
          if (navigator.onLine) {
            ApiServices.getNearmeByCommunityId(param).then((res) => {
              try {
                console.log("getNearmeByCommunityId", res);
                if (res.data && res.data != "null" && res.data.status == 200) {
                  self.setState({
                    getHospitalname: res.data.data,
                  });
                  console.log("state>>>", self.state);
                }
              } catch (err) {
                console.log("err::", err);
                var erroObj = {
                  communityuid: this.props.communityuid,
                  component: 'OnboardingRegVertical',
                  method: 'getFacilityList',
                  error: err
                }
                logError(erroObj);
              }
            });
          }
        // });
      // }
    }

      //getnearmetype handlechange
  handlechange(value) {
    try {
      if (value) {
        console.log("testtttt::::", value);
        this.setState({
          hospitalId: value.id,
          hospitaladdress: value.address,
          hospitalname: value.name,
        });
      }
    } catch (err) {
      console.log(err);
      var erroObj = {
        communityuid: this.props.communityuid,
        component: 'OnboardingRegVertical',
        method: 'handlechange',
        error: err
      }
      logError(erroObj);
    }
    // this.getFacilityList(value);
  }

  //getfacilitytype handlechange
  handleRegionChange(value) {
    try {
      if (value) {
        console.log("testtttt::::", value);
        this.setState({
          regionvalue: value,
        });
        this.getFacilityList(value);
      }
    } catch (err) {
      console.log(err);
      var erroObj = {
        communityuid: this.props.communityuid,
        component: 'OnboardingRegVertical',
        method: 'handleRegionChange',
        error: err
      }
      logError(erroObj);
    }
  }

  updatebottomsheet(i) {
    if (this.props.updatebottomsheet) {
      this.props.updatebottomsheet(i);
    }
  }

  resetFcmToken() {
    if (window.cordova && window.FCMPlugin) {
      window.FCMPlugin.getToken(function (token) {
        setLsData('fcmToken',  token);
      });
    }
  }

  syncOnlineData(){
    this.componentDidMount();
  }

  getAppLogos() {
    var that = this
    if (navigator.onLine) {
      OffileDb.getData('applogos').then(function (result) {
        if (!result.status && result.status != 404) {
          let hlogo = result.data.brandingDetails.filter(o => o.tagline == "headerlogo").map(o => o.icon)[0] || imgUrl.logo;
          let flogo = result.data.brandingDetails.filter(o => o.tagline == "footerlogo").map(o => o.icon)[0] || imgUrl.stoptblogo;
          that.setState({
            headerLogo: hlogo,
            footerLogo: flogo
          });
        }
      });
    }
  }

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
      console.log("getRegistrationForm", param)

      Services.getRegistrationQuestions(param,'slowinternet').then((data) => {
        try {
          let tempquestions = [];
          console.log(data.data.data)
          if (data.data.status == 200) {
            if (data && data.data && data.data.data && data.data.data.length > 0) {
              this.setState({
                questionlist: data.data.data,
                sliderLng: data.data.data.length
              });
              console.log(this.state.questionlist)
              OffileDb.setData('RegistrationForm', data.data.data)
              this.state.questionlist.map((sObj) => {
                sObj.questionList.map((Obj) => {
                  tempquestions.push(Obj)
                });
              });
              this.setState({
                questions: tempquestions
              })
              console.log(tempquestions, this.state.questions)
              let nearmetypeques = this.state.questions.filter(o => o.type === "nearme")
              if(nearmetypeques && nearmetypeques[0] && nearmetypeques[0].type == "nearme"){
                this.getFacilityList();
              }  
              let facilitytypeques = this.state.questions.filter(o => o.type === "facility")
              if(facilitytypeques && facilitytypeques[0] && facilitytypeques[0].type == "facility"){
                this.getRegionList();
              }
              this.loadOfflineRegDeatils()
            }
          }
          this.setState({
            isLoading: false
          });
        } catch (err) {
          console.log("err::", err);
          var erroObj = {
            communityuid: this.props.communityuid,
            component: 'OnboardingRegVertical',
            method: 'getRegistrationForm',
            error: err
          }
          logError(erroObj);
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
    var Qtype = ['radio', 'checkbox', 'dropdown', "nearme", "facility"]
    var str = serialize(form);
    var obj = serialize(form, { hash: true });
    console.log(obj)
    if (Object.keys(obj) && Object.keys(obj).length == 0) {

      swal({
        text: t("It seems that you have not filled your registration form entirely Do you want to skip your registration or you wish to fill-up your details") + "?",
        icon: "warning",
        buttons: {
          skip: t("Skip"),
          register: t("Register")
        }
      }).then((val) => {
        if (val == "skip") {
          this.addGuestUser()
        }
      });

    } else {

      let registrationInfo = [];
      questionlist.map(qobj => {

        var questionobj = qobj['questionList'][0]


        console.log(questionobj)

        if (obj[questionobj.questionId]) {
          /*start condition for usertype */
          var qname = questionobj.name.toLowerCase()
          var qtype = questionobj.type.toLowerCase()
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
            questionobj['response'] = Qtype.includes(questionobj.type.toLowerCase()) ? [...new Set(obj[questionobj.questionId].split(','))] : [obj[questionobj.questionId]]
          }

          if (questionobj.isValidation) {
            this.checkValidation(questionobj)
          }

          if (questionobj && questionobj.dependentQuestionsList && questionobj.dependentQuestionsList.length > 0) {
            this.checkDependentResponsed(questionobj, obj)
          }


          let val = null;
          let fobj = null;
          if(questionobj){
            val = questionobj.response;
          }
          if (questionobj && val && questionobj.dependentQuestionsList && questionobj.dependentQuestionsList.length > 0) {
            fobj = questionobj.dependentQuestionsList.filter((o) =>
              o.selectedOption.includes(parseInt(val[0]))
            );
          }
          if(fobj){
            console.log("fobj>>",fobj)
            let questionResponse = [];
            questionResponse.push(fobj[0]);
            for (var i = 0; i < questionResponse.length; i++) {
              if (fobj && fobj.length > 0 && fobj[0].response){
                questionobj.dependentQuestionsList.splice(0, questionobj.dependentQuestionsList.length, ...fobj);
              }
            }
          }
          registrationInfo.push(questionobj)
        }
      })

      if (this.checkMandatory(questionlist)) {
        if(this.state.compleperc < 100){
          swal({
            text: t("It seems that you have not filled your registration form entirely Do you want to skip your registration or you wish to fill-up your details") + "?",
            icon: "warning",
            buttons: {
              skip: t("Skip"),
              register: t("Register")
            }
          }).then((val) => {
            if (val == "skip") {
              console.log("skip", val)
              this.saveApplicantdeatils(registrationInfo, userType, age, gender, Nickname);
              //setLsData("regiscomplete","false")
            }
          });
        } else{
          this.saveApplicantdeatils(registrationInfo, userType, age, gender, Nickname);
        }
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

      // if (this.state.compleperc >= 100) {
      //   this.saveApplicantdeatils(registrationInfo, userType, age, gender, Nickname);
      //   setLsData("regiscomplete","true")
      // } else {
      //   swal({
      //     text: t("It seems that you have not filled your registration form entirely Do you want to skip your registration or you wish to fill-up your details") + "?",
      //     icon: "warning",
      //     buttons: {
      //       skip: t("Skip"),
      //       register: t("Register")
      //     }
      //   }).then((val) => {
      //     if (val == "skip") {
      //       console.log("skip", val)
      //       this.saveApplicantdeatils(registrationInfo, userType, age, gender, Nickname);
      //       setLsData("regiscomplete","false")
      //     }
      //   });
      // }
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
      if (obj.type == "nearme") {
        nearme = formObj[obj.questionId]
      }
      if (obj.type == "facility") {
        facility = formObj[obj.questionId]
      }

      if (obj.name == "gender") {
        gender = obj.optionMap[formObj[obj.questionId]]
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

        if (obj.isValidation) {
          this.checkValidation(obj)
        }
      } else {
        arr.push(obj)
      }
    })
    return arr;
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
      if(fobj){
        console.log(fobj)
        let questionResponse = [];
        questionResponse.push(fobj[0]);
        for (var i = 0; i < questionResponse.length; i++) {
          if (fobj && fobj.length > 0 && fobj[0].isMandatory && !fobj[0].response) 
          {
            flag = false;
          }
          else if (questionResponse[i] && !that.checkDependentMandatory(questionResponse[i])) 
          {
            flag = false;
            break;
          }
        }
      }
    }
    console.log("dependent mandatory flag",flag)
    return flag;
  }

  saveApplicantdeatils(registrationInfo, userType, age, gender, Nickname) {
    let channelType = '';
    if(!window.cordova){
      channelType = 'webapp'
    }
    let uuid = getLsData('deviceuuid') != null ? getLsData('deviceuuid') :uuidv4();
    var FBuser = getLsData('FBuser')
    let Authuser = auth().currentUser
    var geoLocation = this.state.lat != "" && this.state.lat != null ? true : false;
    setLsData('deviceuuid',  uuid);
    let self = this;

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
      nearmeCaseIdDetails: {
        id: getLsData("hospitalid")
          ? getLsData("hospitalid")
          : 0,
        name: getLsData("hospitalname")
          ? getLsData("hospitalname")
          : "",
        latitude: self.state.lat,
        longitude: self.state.lng,
        nearmeConfiguration: "Imonitor",
        address: getLsData("hospitaladdress")
          ? getLsData("hospitaladdress")
          : "",
      },
      profile: {
        age: age,
        gender: gender,
        nickName: Nickname,
        firstName: Nickname,
        location: {
          coordinates: [this.state.lat, this.state.lng],
          type: "point",
        },
        isProfileComplete:this.state.compleperc >= 100? true : false
      },
      registrationInfoList: {
        languageId: this.props.langId,
        registrationInfo: registrationInfo
      },
      geoLocation: geoLocation
    }

    if (checkvalidation) {
      params.userType = userType;
    }

    if (window.cordova) {
      params.deviceDetails['uuid'] = window.device.uuid
      params.deviceDetails['cordova'] = window.device.cordova
      params.deviceDetails['manufacturer'] = window.device.manufacturer
      params.deviceDetails['model'] = window.device.model
      params.deviceDetails['platform'] = window.device.platform
      params.deviceDetails['serialNumber'] = window.device.uuid
      params.deviceDetails['version'] = window.device.version
      setLsData('deviceuuid',  window.device.uuid);
    }

    if (FBuser != null) {
      params.profile['nickName'] = FBuser.displayName
      params.profile['avtaar'] = FBuser.photoURL
    }

    // param.profile = Object.assign({}, obj, param.profile);
    console.log(params)
    if (navigator.onLine) {
      this.state.userPresent ? this.updateUserData(params) : this.submitApiData(params);
    } else {
      this.saveRegiFormOffline(params)
    }

    if (Nickname && Authuser == null) {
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
    } else if (Nickname && Authuser != null) {
      Authuser.updateProfile({
        displayName: Nickname,
      }).then(function (res) {
        console.log("updateProfile res>>", res);
      })
    }

  }


  submitApiData(params) {
    Services.addApplicant(params).then((res) => {
      try {
        if (res.data.status == 200) {
          OffileDb.removeData('Applicantdeatils')
          setLsData(
            "obj",
            {
              roleId: res.data.data.roleId,
              roleType: res.data.data.roleType,
              userId: res.data.data.userId,
              userType: res.data.data.userType,
            }
          );

          this.setProfileCompletion()
          this.getUserDetail()
          this.props.history.push("/Thankspage1");
        }
      } catch (err) {
        console.log("err::", err);
        var erroObj = {
          communityuid: this.props.communityuid,
          component: 'OnboardingRegVertical',
          method: 'submitApiData',
          error: err
        }
        logError(erroObj);
      }
    }).catch((error) => {
      this.checkUserPresent();
    });;
  }
  
  updateUserData(params) {
    console.log(params)
    params['userId'] = getLsData('obj').userId;
    Services.updateApplicant(params).then((res) => {
      try {
        console.log(res)
        if (res.data.status == 200) {
          setLsData(
            "obj",
            {
              roleId: res.data.data.roleId,
              roleType: res.data.data.roleType,
              userId: res.data.data.userId,
              userType: res.data.data.userType,
            }
          );
          this.setProfileCompletion()
          this.getUserDetail()
          this.props.history.push("/Thankspage1");
        }
      } catch (err) {
        console.log("err::", err);
        var erroObj = {
          communityuid: this.props.communityuid,
          component: 'OnboardingRegVertical',
          method: 'updateUserData',
          error: err
        }
        logError(erroObj);
      }
    });
  }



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
      title: t("Unstable internet connection"),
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
      var form = document.getElementById('registerform')
      var str = serialize(form);
      var obj = serialize(form, { hash: true });
      var counterlen = Object.keys(obj).length
      var avg = 100 / len;
      var per = avg * counterlen;
      console.log(per, this.state.compleperc)
      this.setState({
        compleperc: per
      })
      this.props.setOnboardPernt(per);
    }, 500);
  }

  addGuestUser() {
   
    const { t } = this.props;
    var geoLocation = this.state.lat != "" && this.state.lat != null ? true : false;
    var FBuser = getLsData('FBuser')
    if (navigator.onLine) {
      let channelType = '';
      if(!window.cordova){
        channelType = 'webapp'
      }
      let uuid =  getLsData('deviceuuid') != null ? getLsData('deviceuuid') :uuidv4();
      var geoLocation = this.state.lat != "" && this.state.lat != null ? true : false;
      setLsData('deviceuuid', uuid);;
      var param = {
        communicationDetails: {
          fcmId: getLsData('fcmToken'),
          channel: channelType
        },
        communityId: this.props.communityuid,
        deviceDetails: {
          serialNumber: uuid,
        },
        profile: {
          location: {
            coordinates: [this.state.lat, this.state.lng],
            type: "point",
          },
          isProfileComplete:this.state.compleperc >= 100? true : false
        },
        preferredLanguageId: this.props.langId,
        geoLocation: geoLocation
      };
      if (window.cordova) {
        param.deviceDetails['uuid'] = window.device.uuid
        param.deviceDetails['cordova'] = window.device.cordova
        param.deviceDetails['manufacturer'] = window.device.manufacturer
        param.deviceDetails['model'] = window.device.model
        param.deviceDetails['platform'] = window.device.platform
        param.deviceDetails['serialNumber'] = window.device.uuid
        param.deviceDetails['version'] = window.device.version
        setLsData('deviceuuid', window.device.uuid);
      }

      if (FBuser != null) {
        param.profile['nickName'] = FBuser.displayName
        param.profile['avtaar'] = FBuser.photoURL
      }

      if (this.state.userPresent) {
        this.setProfileCompletion()
        this.props.history.push("/Thankspage1");
      } else {
        console.log(param)
        Services.addApplicant(param).then((res) => {
          try {
            if (res.data.status == 200) {
              setLsData(
                "obj",
                {
                  roleId: res.data.data.roleId,
                  roleType: res.data.data.roleType,
                  userId: res.data.data.userId,
                  userType: res.data.data.userType,
                }
              );
              //let regiscomplete =  getLsData('regiscomplete') != null ? getLsData('regiscomplete') : "false";
              //setLsData("regiscomplete", "false")
              this.getUserDetail()
              this.setProfileCompletion()
              this.props.history.push("/Thankspage1");
            }
          } catch (err) {
            console.log("err::", err);
            var erroObj = {
              communityuid: this.props.communityuid,
              component: 'OnboardingRegVertical',
              method: 'addGuestUser',
              error: err
            }
            logError(erroObj);
          }
        }).catch((error) => {
          console.log("getRequest err>>", error);
          this.checkUserExist()
        });
      }
    } else {
      swal({
        title: t("Unstable internet connection"),
        text: t("please check network connection"),
        icon: "success",
        button: t("Ok"),
      }).then((val) => {
      });
    }
  }

  checkUserExist(param) {
    if (window.cordova) {
      var para = {
        "communityId": this.props.communityuid,
        "serialNumber": window.device.uuid //param.deviceDetails.serialNumber,
      }
      Services.checkIfApplicantExists(para).then((res) => {
        try {
          if (res && res.data.status == 200) {
            setLsData(
              "obj",
              {
                roleId: res.data.data.roleId,
                roleType: res.data.data.roleType,
                userId: res.data.data.userId,
                userType: res.data.data.userType,
              }
            );
            this.getUserDetail()
            setLsData("deviceuuid", window.device.uuid);
            this.props.history.push("/Thankspage1");
          }
        } catch (err) {
          console.log("err::", err);
          var erroObj = {
            communityuid: this.props.communityuid,
            component: 'OnboardingRegVertical',
            method: 'checkUserExist',
            error: err
          }
          logError(erroObj);
        }
      })
    }
  }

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
        updatebottomsheet={this.updatebottomsheet}
        nearmeflag={false}
        nearmeDet={this.handlechange}
        nearmeFacilityDet={this.handleRegionChange}
        hospitalarr={this.state.getHospitalname}
        regionarr={this.state.getRegionName}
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
    dependentQueSet = [];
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
    quslist = quslist.sort((a, b) => a.key - b.key);
    return quslist;
  }

  getDependentQuestion(element) {
    if (element.dependentQuestionsList && dependentQuesArr[element.questionId]) {
      var dependentQueObj = element.dependentQuestionsList.filter(o => o.selectedOption == dependentQuesArr[element.questionId])
      if (dependentQueObj && dependentQueObj.length > 0) {
        dependentQueObj.map((element2) => {
          dependentQueSet.push(this.getQuestion(element2));
          if(element2 && element2.dependentQuestionsList && element2.dependentQuestionsList.length > 0){
            this.getDependentQuestion(element2)
          }
        })
      }
    }
  }

  setProfileCompletion()
  {
    // if(navigator.onLine){
    //   let userId = null;
    
    //   userId = getLsData('obj').userId
      
    //   var param = {
    //     "communityId": this.props.communityuid,
    //     "userId": userId
    //   }
    //     Services.getUserProfile(param).then((res) => {
    //       if (res.status == 200) {
    //         console.log(res.data.data)
    //         if (res.data.data.profile.isProfileComplete == true) {
    //           setLsData('regiscomplete', "true")
    //         }
    //         else {
    //           setLsData('regiscomplete', "false")
    //         }
    //       }
    //     });  
    // }else{
      if (this.state.compleperc >= 100) {
        setLsData('regiscomplete', "true")
      }
      else {
        setLsData('regiscomplete', "false")
      }
    // }
    
  }

  getUserDetail() {
    if(navigator.onLine || !getLsData('FBuser')){
    let Authuser = auth().currentUser
    let userId = getLsData("obj").userId;
    let params = {
      communityId: this.props.communityuid,
      userId: userId,
    };
    
    console.log('userId>>', params)
    Services.getUserProfile(params).then((result) => {
      try{
        console.log("getUserProfile>>", result);
        if (result.data.status == 200) {
          console.log("Data",result.data.data,Authuser)
          setLsData("regiscomplete",result.data.data.profile.isProfileComplete)
          if (result.data.data.profile.nickName && Authuser == null) {
            signInAnonymously().then((res) => {
              auth().onAuthStateChanged((user) => {
                if (user) {
                  user.updateProfile({
                    displayName: result.data.data.profile.nickName,
                    photoURL: result.data.data.profile.avtaar,
                  }).then(function (res) {
                    console.log("updateProfile resif>>", res);
                    setLsData('FBuser', {
                      photoURL: result.data.data.profile.avtaar,
                      displayName: result.data.data.profile.nickName,
                      uid: user.uid
                    })
                  }).catch(function (error) {
                    console.log("updateProfile error>>", error);
                  });
                } else {
                  console.log("error>>", user);
                }
              });
            }).catch((err) => console.log("err>>>", err));
          } else if (result.data.data.profile.nickName && Authuser != null) {
            Authuser.updateProfile({
              displayName: result.data.data.profile.nickName,
              photoURL: result.data.data.profile.avtaar
            }).then(function (res) {
              console.log("updateProfile reselse>>", res);
              setLsData('FBuser', {
                photoURL: result.data.data.profile.avtaar,
                displayName: result.data.data.profile.nickName,
                uid:Authuser.uid
              })
            })
          }
        }
      }catch(err){
        console.log("err::", err);
        var erroObj = {
          communityuid: this.props.communityuid,
          component: 'OnboardingRegVertical',
          method: 'getUserDetail',
          error: err
        }
        logError(erroObj);
      }
    });
    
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
      <div className="onboarding-page fulllengthpage selectlangpage">
        <div className="gridcontainer">
          <Grid container spacing={3} className="gridcontainer">
            <Header></Header>
            <Grid
              item
              xs={12}
              className="onboardingsliderdivcontent onboardingscrollcontent"
            >
              <div className="onboardingslider-container">
                <form id="registerform" onSubmit={this.handleSubmit}>

                  {this.state && this.state.questionlist && this.state.questionlist.length == 0 ? navigator.onLine == false ? 
                              (
                                <div className="no-internet" onClick={this.syncOnlineData}>
                                  <div className="offline-icon"><WifiOffIcon /></div>
                                  <div className="offline-desc">{t("You are in offline mode")}</div>
                                </div>
                              ) : (
                                // <strong><p>{t('No Data Found')}</p></strong>
                                <></>
                                // <Loader isLoading={true} />
                              ) : (quslist)}


                  <Grid container spacing={3} className="">
                    <Grid
                      item
                      xs={12}
                      className="text-center registaionsubmit"
                    >
                      <div className="">
                        <Button
                          type="submit"
                          color="primary"
                          disableElevation
                          className="skipbtn w-50percent"
                        >
                          <Trans>
                            <span>{t("Submit")} </span>{" "}
                          </Trans>
                        </Button>
                      </div>
                    </Grid>
                  </Grid>

                </form>
              </div>
            </Grid>

            {/* <Grid item xs={12} className="text-center skipbtnholder zero">
                <div className=" registaionskip">
                  <Link to="/Thankspage1">
                  <Button
                    variant=""
                    color="primary"
                    disableElevation
                    className="skipbtn"
                    onClick={() => this.addGuestUser()}
                  >
                    <Trans> {t("skip")} </Trans>
                  </Button>
                  </Link>
                </div>
              </Grid> */}
            <Grid item xs={12} className="text-center skipbtnholder zero">
              <div className="getstarted-btn-holder">
                {/* <Link to="/Thankspage1"> */}
                <Button
                  variant=""
                  color="primary"
                  disableElevation
                  className="skipbtn"
                  onClick={() => this.addGuestUser()}
                >
                  <Trans> {t("Skip")} </Trans>
                </Button>
                {/* </Link> */}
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