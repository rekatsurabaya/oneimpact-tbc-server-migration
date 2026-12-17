import React, { Component } from "react";
import { v4 as uuidv4 } from "uuid";
import * as _ from "lodash";
import Slider from "react-slick";
import NavigateBeforeIcon from '@material-ui/icons/NavigateBefore';
import NavigateNextIcon from '@material-ui/icons/NavigateNext';
import Progressbarpage from "../Template/progreebarpage";
import EvidenceCapture from "../Chat/EvidenceCapture";
import FormControl from "@material-ui/core/FormControl";
import Radio from "@material-ui/core/Radio";
import RadioGroup from "@material-ui/core/RadioGroup";
import FormControlLabel from "@material-ui/core/FormControlLabel";
import TextField from '@material-ui/core/TextField';
import WifiOffIcon from "@material-ui/icons/WifiOff";
import CheckCircleOutlineIcon from '@material-ui/icons/CheckCircleOutline';
import serialize from "form-serialize";
import swal from "sweetalert";
import { logError, signInAnonymously } from "../../helpers/auth";
import { auth } from "../../service/firebase";
import { withTranslation, Trans } from "react-i18next";
import Grid from "@material-ui/core/Grid";
import Button from "@material-ui/core/Button";
import OnboardingRegistration from "./OnboardingRegistration";
import { connect } from "react-redux";
import { setLangID, setOnboardPernt } from "../../redux/actions/appActions";
import Services from "../../api/api";
import imgUrl from "../../assets/images/imageUrl.js";
import Customcircularprogress from "./Customcircularprogress.js";
import { withRouter } from "react-router-dom";
import Header from "./Header";
import OffileDb from '../../config/pouchDB';
import { setLsData, getLsData, removeLsData } from "../../service/lsencryption";
import Loader from "../loaders/loader";
import ExitToAppIcon from '@material-ui/icons/ExitToApp';
import { Link } from "react-router-dom";
import { createStore } from 'redux';
import reducer from '../../redux/reducers/appReducer';

const store = createStore(reducer);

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
let slidercounter = 0;
let dependentQuesArr = {};
let dependentResponseArr = [];
let dependentQueSet = [];
let userType = '';
let nearme = null;
let facility = null;
let age = '';
let gender = '';
let checkvalidation = true;
let Nickname = '';

class SimpleSlider extends Component {
  constructor(props) {
    super(props);
    this.state = {
      questionlist: [],
      isOpened: false,
      isLoading: true,
      lat: '',
      lng: '',
      showSlider: true,
      currentSlide: 0,
      img: [],
      name: "",
      newSlide: 0,
      reintialise: true,
      sliderLng: 0,
      userPresent: false,
      animCssClasses: "animate__animated animate__zoomIn animate__faster",
      headerLogo: imgUrl.longlogo,
      footerLogo: imgUrl.stoptblogo,
      value: "",
      userid: "",
      userProfile: {},
      avatarList: [],
      profilePic: "",
      oldSlide: 0,
      activeSlide: 0,
      activeSlide2: 0,
      getHospitalname: [],
      getRegionName: [],
      hospitalId: 0,
      regionvalue: null,
      questions: [],
      hospitalname: "",
      hospitaladdress: "",
      compleperc: 0,
      cameraicon: imgUrl.cameraicon
    };
    this.afterChange = this.afterChange.bind(this);
    this.handleChange = this.handleChange.bind(this);
    this.beforeChange = this.beforeChange.bind(this);
    this.handleSubmit = this.handleSubmit.bind(this);
    this.updateCompletionPer = this.updateCompletionPer.bind(this);
    this.next = this.next.bind(this);
    this.previous = this.previous.bind(this);
    this.handleChangeImage = this.handleChangeImage.bind(this);
    this.handleChangeName = this.handleChangeName.bind(this);
    this.updateUrl = this.updateUrl.bind(this);
    this.checkMandatory = this.checkMandatory.bind(this);
    this.checkDependentMandatory = this.checkDependentMandatory.bind(this);
    this.handleNearmeChange = this.handleNearmeChange.bind(this);
    this.handleRegionChange = this.handleRegionChange.bind(this);
    this.calcultePercentage = this.calcultePercentage.bind(this);
    this.updatebottomsheet = this.updatebottomsheet.bind(this);
    this.syncOnlineData = this.syncOnlineData.bind(this);
    this.getFacilityList = this.getFacilityList.bind(this);
    this.getRegionList = this.getRegionList.bind(this);
    this.setProfileCompletion = this.setProfileCompletion.bind(this);
    this.getUserDetail = this.getUserDetail.bind(this);
    this.registerInFirebase = this.registerInFirebase.bind(this);
  }

  componentDidMount() {
    setLsData("currentslideindex", -1)
    counterArr = [];
    dependentQueSet = [];
    dependentQuesArr = {};
    let deviceuuid = getLsData('deviceuuid');
    let userObj = getLsData('obj');
    this.props.setOnboardPernt(0);
    OffileDb.setDatabase()
    this.getAppLogos();
    this.getCurrentLocation();
    this.getRegistrationForm();
    this.resetFcmToken();
    console.log('componentDidMount :: ',deviceuuid, userObj)
    if (deviceuuid && userObj) {
      this.props.history.push("/layout");
    } else {
      this.checkUserPresent();
    }
    let self = this;
    self.getAvatarList();
    console.log("componentDidMount>>", self.state);
    let avatar = [];
    Object.keys(imgUrl).map((imgKey) => {
      if (imgKey.includes("avatar")) {
        avatar.push({
          name: imgKey,
          url: imgUrl[imgKey],
        });
      }
    });

    self.setState({
      img: avatar,
      isLoading: false,
    });
    self.getFacilityList();
    self.getRegionList();
    self.calcultePercentage();
  }


  registerInFirebase(Nickname) {
    let Authuser = auth().currentUser;
    let Avataarurl = getLsData('Avataarurl') ? getLsData('Avataarurl') : '';
    if (Nickname && Authuser == null) {
      signInAnonymously()
        .then((res) => {
          auth().onAuthStateChanged((user) => {
            if (user) {
              user
                .updateProfile({
                  displayName: Nickname,
                  photoURL: Avataarurl
                })
                .then(function (res) {
                  console.log("updateProfile res>>", res);
                  setLsData('FBuser', {
                    photoURL: Avataarurl,
                    displayName: Nickname,
                    uid: user.uid
                  })
                })
                .catch(function (error) {
                  console.log("updateProfile error>>", error);
                });
            } else {
              console.log("error>>", user);
            }
          });
        })
        .catch((err) => console.log("err>>>", err));
    } else if (Nickname && Authuser != null) {
      Authuser.updateProfile({
        displayName: Nickname,
        photoURL: Avataarurl
      }).then(function (res) {
        console.log("updateProfile res>>", res);
      });
    }
  }

  checkUserPresent() {
    if (navigator.onLine) {
      let deviceuuid = getLsData("deviceuuid");
      //if (window.cordova) {
      var para = {
        communityId: this.props.communityuid,
        serialNumber: window.cordova ? window.device.uuid : deviceuuid, //param.deviceDetails.serialNumber,
      };
      console.log(para);
      Services.checkIfApplicantExists(para).then((res) => {
        try {
          console.log(res);
          if (res && res.data.status == 200) {
            setLsData("obj", {
              roleId: res.data.data.roleId,
              roleType: res.data.data.roleType,
              userId: res.data.data.userId,
              userType: res.data.data.userType,
            });
            this.setState({ userPresent: true });
            this.getUserDetail();
            setLsData("deviceuuid", window.device.uuid);
          }
        } catch (err) {
          console.log("err::", err);
          var erroObj = {
            communityuid: this.props.communityuid,
            component: "Onboardingslider",
            method: "checkUserPresent",
            error: err,
          };
          logError(erroObj);
        }
      });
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
      Services.getRegionListForNearmeByCommunityId(param).then((res) => {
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
            component: "Onboardingslider",
            method: "getRegionList",
            error: err,
          };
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
      Services.getNearmeByCommunityId(param).then((res) => {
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
            component: "Onboardingslider",
            method: "getFacilityList",
            error: err,
          };
          logError(erroObj);
        }
      });
    }
    // });
    // }
  }

  //getnearmetype handlechange
  handleNearmeChange(value) {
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
        component: "Onboardingslider",
        method: "handleNearmeChange",
        error: err,
      };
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
        component: "Onboardingslider",
        method: "handleRegionChange",
        error: err,
      };
      logError(erroObj);
    }
  }

  updatebottomsheet(i) {
    if (this.props.updatebottomsheet) {
      this.props.updatebottomsheet(i);
    }
  }

  handleBackClick() {
    this.props.history.push(`/Welcomemsgpage1`);
  }

  resetFcmToken() {
    if (window.cordova && window.FCMPlugin) {
      window.FCMPlugin.getToken(function (token) {
        setLsData("fcmToken", token);
      });
    }
  }

  syncOnlineData() {
    this.componentDidMount();
  }

  getAppLogos() {
    var that = this;
    if (navigator.onLine) {
      OffileDb.getData("applogos").then(function (result) {
        if (!result.status && result.status != 404) {
          let hlogo =
            result.data.brandingDetails
              .filter((o) => o.tagline == "headerlogo")
              .map((o) => o.icon)[0] || imgUrl.logo;
          let flogo =
            result.data.brandingDetails
              .filter((o) => o.tagline == "footerlogo")
              .map((o) => o.icon)[0] || imgUrl.stoptblogo;
          that.setState({
            headerLogo: hlogo,
            footerLogo: flogo,
          });
        } else {
          var param = {
            communityId: that.props.communityuid,
          };
          Services.getCommunityBrandingByCommunityId(param, 'slowinternet').then((res) => {
            try {
              console.log(res)
              if (res.status != 200 || res == "Error: Network Error") {
                console.log("incoming")
                that.setState({
                  isLoading: false
                })
              }
              if (res.status == 200 && res.data.data && res.data.data.isLogoVisible) {
                let hlogo = res.data.data.brandingDetails.filter(o => o.tagline == "headerlogo").map(o => o.icon)[0] || imgUrl.logo;
                let flogo = res.data.data.brandingDetails.filter(o => o.tagline == "footerlogo").map(o => o.icon)[0] || imgUrl.poweredby;
                let logovisiblee = res.data.data.isLogoVisible;
                console.log("logovisiblee::", logovisiblee)
                that.setState({
                  headerLogo: hlogo,
                  footerLogo: flogo,
                  logovisible: logovisiblee,
                  isLoading: false
                });
                OffileDb.setData('applogos', res.data.data)
              } else {
                that.setState({
                  isLoading: false
                });
              }
            } catch (err) {
              console.log("err::", err)
              var errorObj = {
                component: 'Onboarding',
                method: 'getAppLogos',
                error: err
              }
              logError(errorObj);
            }
          })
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
      console.log("getRegistrationForm", param);

      Services.getRegistrationQuestions(param, "slowinternet").then((data) => {
        try {
          let tempquestions = [];
          console.log(data.data.data);
          if (data.data.status == 200) {
            if (
              data &&
              data.data &&
              data.data.data &&
              data.data.data.length > 0
            ) {
              this.setState({
                questionlist: data.data.data,
                sliderLng: data.data.data.length,
              });
              console.log(this.state.questionlist);
              OffileDb.setData("RegistrationForm", data.data.data);
              this.state.questionlist.map((sObj) => {
                sObj.questionList.map((Obj) => {
                  tempquestions.push(Obj);
                });
              });
              this.setState({
                questions: tempquestions,
              });
              console.log(tempquestions, this.state.questions);
              let nearmetypeques = this.state.questions.filter(
                (o) => o.type === "nearme"
              );
              if (
                nearmetypeques &&
                nearmetypeques[0] &&
                nearmetypeques[0].type == "nearme"
              ) {
                this.getFacilityList();
              }
              let facilitytypeques = this.state.questions.filter(
                (o) => o.type === "facility"
              );
              if (
                facilitytypeques &&
                facilitytypeques[0] &&
                facilitytypeques[0].type == "facility"
              ) {
                this.getRegionList();
              }
              this.loadOfflineRegDeatils();
            }
          }
          this.setState({
            isLoading: false,
          });
        } catch (err) {
          console.log("err::", err);
          var erroObj = {
            communityuid: this.props.communityuid,
            component: "Onboardingslider",
            method: "getRegistrationForm",
            error: err,
          };
          logError(erroObj);
        }
      });
    }
  }

  beforeChange(current, newslide) {
    var len = document.getElementsByClassName("slick-slide").length - 1;
    if (len == newslide) {
      this.setState({
        isOpened: true,
        animCssClasses: "invisible",
        showSlider: false,
        currentSlide: current,
        newSlide: newslide,
        oldSlide: current,
        activeSlide: newslide
      });
    } else {
      this.setState({
        isOpened: false,
        currentSlide: current,
        newSlide: newslide,
        showSlider: false,
        animCssClasses: "invisible",
        oldSlide: current,
        activeSlide: newslide
      });
    }

    setTimeout(() => {
      this.setState({
        animCssClasses: "animate__animated animate__zoomIn animate__faster",
      });
    }, 1000);
  }

  afterChange(current) {
    this.setState({
      showSlider: true,
      activeSlide2: current
    });
    setLsData("currentslideindex", current - 1)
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
    this.setState({isLoading:true})
    const form = event.target;
    var Qtype = ["radio", "checkbox", "dropdown", "nearme", "facility"];
    var str = serialize(form);
    var obj = serialize(form, { hash: true });
    console.log(obj);
    if (Object.keys(obj) && Object.keys(obj).length == 0 && this.state.name === null && this.state.value === null) {
      this.setState({isLoading:false})

      swal({
        text:
          t(
            "It seems that you have not filled your registration form entirely Do you want to skip your registration or you wish to fill-up your details"
          ) + "?",
        icon: "warning",
        buttons: {
          // skip: t("Skip"),
          register: t("Register"),
        },
      }).then((val) => {
        if (val == "skip") {
          this.addGuestUser();
        }
      });
    } else {
      let registrationInfo = [];
      questionlist.map((qobj) => {
        var questionobj = qobj["questionList"][0];

        console.log("questionobj", questionobj);

        if (obj[questionobj.questionId]) {
          /*start condition for usertype */
          var qname = questionobj.name.toLowerCase();
          var qtype = questionobj.type.toLowerCase();
          if (qname == "age") {
            age = Qtype.includes(questionobj.type.toLowerCase())
              ? questionobj.optionMap[obj[questionobj.questionId]]
              : obj[questionobj.questionId];
          }
          if (qtype == "nearme") {
            nearme = Qtype.includes(questionobj.type.toLowerCase())
              ? questionobj.optionMap[obj[questionobj.questionId]]
              : obj[questionobj.questionId];
          }
          if (qtype == "facility") {
            facility = Qtype.includes(questionobj.type.toLowerCase())
              ? questionobj.optionMap[obj[questionobj.questionId]]
              : obj[questionobj.questionId];
          }

          if (qname == "gender" || qname == "sex") {
            gender = Qtype.includes(questionobj.type.toLowerCase())
              ? questionobj.optionMap[obj[questionobj.questionId]]
              : obj[questionobj.questionId];
          }

          if (
            questionobj.name == "usertype" ||
            questionobj.name == "userrole"
          ) {
            let selectedUserType =
              questionobj.optionMap[obj[questionobj.questionId]];
            userType = selectedUserType;
          }

          if (qname == "nickname" || qname == "your profile name") {
            Nickname = Qtype.includes(questionobj.type.toLowerCase())
              ? questionobj.optionMap[obj[questionobj.questionId]]
              : obj[questionobj.questionId];
          }

          /*end condition for usertype */
          if (Array.isArray(obj[questionobj.questionId])) {
            questionobj["response"] = obj[questionobj.questionId];
            console.log("obj[questionobj.questionId]", obj[questionobj.questionId]);
          } else {
            questionobj["response"] = Qtype.includes(
              questionobj.type.toLowerCase()
            )
              ? [...new Set(obj[questionobj.questionId].split(","))]
              : [obj[questionobj.questionId]];
          }

          if (questionobj.isValidation) {
            this.checkValidation(questionobj);
          }

          if (
            questionobj &&
            questionobj.dependentQuestionsList &&
            questionobj.dependentQuestionsList.length > 0
          ) {
            this.checkDependentResponsed(questionobj, obj);
          }

          let val = null;
          let fobj = null;
          if (questionobj) {
            val = questionobj.response;
          }
          if (
            questionobj &&
            val &&
            questionobj.dependentQuestionsList &&
            questionobj.dependentQuestionsList.length > 0
          ) {
            fobj = questionobj.dependentQuestionsList.filter((o) =>
              o.selectedOption.includes(parseInt(val[0]))
            );
          }
          if (fobj) {
            console.log("fobj>>", fobj);
            let questionResponse = [];
            questionResponse.push(fobj[0]);
            for (var i = 0; i < questionResponse.length; i++) {
              if (fobj && fobj.length > 0 && fobj[0].response) {
                questionobj.dependentQuestionsList.splice(
                  0,
                  questionobj.dependentQuestionsList.length,
                  ...fobj
                );
              }
            }
          }

          
          if(questionobj.type === "number"){
            console.log("country code get", getLsData('countrycode'));
            let countryCode = (getLsData('countrycode'));
            console.log("country code", countryCode);
            let tempArr = countryCode.split(" ")
            console.log("split", tempArr);
            console.log("split numn", String(tempArr[1]) + obj[questionobj.questionId]);
            questionobj["response"] = [tempArr[1] + obj[questionobj.questionId]];
          }   
          registrationInfo.push(questionobj);
        }
      });
      console.log("registrationInfo after", registrationInfo);
      console.log("values>>>", this.state.name, this.state.value);
      if(!this.state.name || !this.state.value){
      
        swal({
          text:
            t(
              "Please fill username and Avatar"
            ) + "?",
          icon: "warning",
          buttons: {
            // skip: t("Skip"),
            register: t("Register"),
          },
        })
        this.setState({isLoading:false})
        return false
      }
      signInAnonymously(this.state.name)
      if (this.checkMandatory(questionlist)) { 
        if (this.state.compleperc < 100 ) {
          this.setState({isLoading:false})
          swal({
            text:
              t(
                "It seems that you have not filled your registration form entirely please fill-up your details"
              ) + "?",
            icon: "warning",
            buttons: {
              // skip: t("Skip"),
              register: t("Register"),
            },
          }).then((val) => {
            if (val == "skip") {
              console.log("skip", val);
              this.saveApplicantdeatils(
                registrationInfo,
                userType,
                age,
                gender,
                Nickname
              );
              //setLsData("regiscomplete","false")
            }
          });
        } else {
          this.saveApplicantdeatils(
            registrationInfo,
            userType,
            age,
            gender,
            Nickname
          );
        }
      } else {
        this.setState({isLoading:false})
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
      questionobj.dependentQuestionsList = this.getDependentResponse(
        questionobj.dependentQuestionsList,
        questionobj.questionId,
        obj
      );
      if (questionobj.dependentQuestionsList) {
        questionobj.dependentQuestionsList.forEach((q) => {
          this.checkDependentResponsed(q, obj);
        });
      }
    }
  }

  getDependentResponse(depenArr, parantid, formObj) {
    var arr = [];
    depenArr.forEach((obj) => {
      if (obj.name == "age") {
        age = obj.optionMap[formObj[obj.questionId]];
      }
      if (obj.type == "nearme") {
        nearme = formObj[obj.questionId];
      }
      if (obj.type == "facility") {
        facility = formObj[obj.questionId];
      }

      if (obj.name == "gender") {
        gender = obj.optionMap[formObj[obj.questionId]];
      }

      if (obj.name == "usertype" || obj.name == "userrole") {
        let selectedUserType = obj.optionMap[formObj[obj.questionId]];
        userType = selectedUserType;
      }

      var id = obj.questionId;
      if (formObj[id] != undefined) {
        //obj.response = [formObj[id]]
        obj.response =
          obj.type == "checkbox" && typeof formObj[id] == "object"
            ? formObj[id]
            : [formObj[id]];
        arr.push(obj);

        if (obj.isValidation) {
          this.checkValidation(obj);
        }
      } else {
        arr.push(obj);
      }
    });
    return arr;
  }

  checkValidation(questionobj) {
    if (!questionobj.response) {
      checkvalidation = false;
    } else if (
      questionobj.validations != null &&
      questionobj.validations.length > 0
    ) {
      if (questionobj.validations[0].validationType == "Verify") {
        if (
          questionobj.validations[0].validationValues[1] !=
          questionobj.response[0]
        ) {
          checkvalidation = false;
        }
      }
    }
  }

  checkMandatory(questionobj) {
    var flag = true;
    let that = this;
    let questionResponse = null;
    let finalarr = [];
    questionobj &&
      questionobj.map((obj) => {
        questionResponse = obj.questionList;
        finalarr.push(questionResponse[0]);
      });
    console.log("finalarr",finalarr);
    if (finalarr) {
      for (var i = 0; i < finalarr.length; i++) {
        if (finalarr[i] && finalarr[i].isMandatory && !finalarr[i].response && that.state.name === null && that.state.value === null) {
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
    console.log("flag value>>>", flag);
    return flag;
  }

  checkDependentMandatory(qobj) {
    var flag = true;
    let that = this;
    let val = null;
    if (qobj) {
      val = qobj.response;
    }
    if (
      qobj &&
      val &&
      qobj.dependentQuestionsList &&
      qobj.dependentQuestionsList.length > 0
    ) {
      let fobj = qobj.dependentQuestionsList.filter((o) =>
        o.selectedOption.includes(parseInt(val[0]))
      );
      if (fobj) {
        console.log(fobj);
        let questionResponse = [];
        questionResponse.push(fobj[0]);
        for (var i = 0; i < questionResponse.length; i++) {
          if (
            fobj &&
            fobj.length > 0 &&
            fobj[0].isMandatory &&
            !fobj[0].response
          ) {
            flag = false;
          } else if (
            questionResponse[i] &&
            !that.checkDependentMandatory(questionResponse[i])
          ) {
            flag = false;
            break;
          }
        }
      }
    }
    console.log("dependent mandatory flag", flag);
    return flag;
  }

  saveApplicantdeatils(registrationInfo, userType, age, gender, Nickname) {
    let channelType = "";
    if (!window.cordova) {
      channelType = "webapp";
    }
    let uuid =
      getLsData("deviceuuid") != null ? getLsData("deviceuuid") : uuidv4();
    var FBuser = getLsData("FBuser");
    let Authuser = auth().currentUser;
    var geoLocation =
      this.state.lat != "" && this.state.lat != null ? true : false;
    setLsData("deviceuuid", uuid);
    let self = this;

    let params = {
      communicationDetails: {
        fcmId: getLsData("fcmToken"),
        channel: channelType,
      },
      communityId: this.props.communityuid,
      deviceDetails: {
        serialNumber: uuid,
      },
      preferredLanguageId: this.props.langId,
      nearmeCaseIdDetails: {
        id: getLsData("hospitalid") ? getLsData("hospitalid") : 0,
        name: getLsData("hospitalname") ? getLsData("hospitalname") : "",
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
        displayName: Nickname,
        location: {
          coordinates: [this.state.lat, this.state.lng],
          type: "point",
        },
        isProfileComplete: this.state.compleperc >= 100 ? true : false,
      },
      registrationInfoList: {
        languageId: this.props.langId,
        registrationInfo: registrationInfo,
      },
      geoLocation: geoLocation,
    };

    if (checkvalidation) {
      params.userType = userType;
    }

    if (window.cordova) {
      params.deviceDetails["uuid"] = window.device.uuid;
      params.deviceDetails["cordova"] = window.device.cordova;
      params.deviceDetails["manufacturer"] = window.device.manufacturer;
      params.deviceDetails["model"] = window.device.model;
      params.deviceDetails["platform"] = window.device.platform;
      params.deviceDetails["serialNumber"] = window.device.uuid;
      params.deviceDetails["version"] = window.device.version;
      setLsData("deviceuuid", window.device.uuid);
    }

    if (FBuser != null) {
      params.profile["nickName"] = FBuser.displayName;
      params.profile["avtaar"] = FBuser.photoURL;
    }

    // param.profile = Object.assign({}, obj, param.profile);
    console.log(params);
    if (navigator.onLine) {
      this.state.userPresent
        ? this.updateUserData(params)
        : this.submitApiData(params);
    } else {
      this.saveRegiFormOffline(params);
    }
    Nickname = getLsData("UserName");
    this.registerInFirebase(Nickname);
  }

  submitApiData(params) {
    const { t } = this.props;
    params.profile["nickName"] = getLsData('UserName') ? getLsData('UserName') : ''
    params.profile["firstName"] = getLsData('UserName') ? getLsData('UserName') : ''

    var regInfoParams = params?.registrationInfoList?.registrationInfo;
    var emailQuestion = regInfoParams.filter(
      (obj) => obj?.commonIdentifier == 'EMAIL'
    );

    var phoneNumber = regInfoParams.filter(
      (obj) => obj?.commonIdentifier == 'PHONENUMBER'
    );
    if(phoneNumber.length > 0){
      setLsData('userphonenum', phoneNumber[0]["response"][0]);
    }
    console.log("Phone number", phoneNumber);

    params.userId = getLsData("userid")
    this.updateUserData(params);

    // if (emailQuestion && emailQuestion.length > 0) {
    //   var emailId = emailQuestion[0]["response"][0];
    //   console.log("emailId", emailId);

    //   var communiyParams ={
    //     communityId: this.props.communityuid,
    //   }
    //   Services.getCommunitywiseRoleList(communiyParams).then((res) => {
    //     // get applicant role id
    //     if (res.data.status == 200) {
    //       console.log("getCommunitywiseRoleList", res);
    //       var roleObj = res?.data?.data.filter(
    //         (rObj) => rObj.roleName == 'Applicant'
    //       );
    //       var userParams = {
    //         communityId: this.props.communityuid,
    //         roleId:roleObj[0].roleId,
    //         roleType:"Applicant",
    //         userName:emailId,
    //         phoneNumber:"",
    //         socialChannelDetails:{},
    //         communityRegionIdList:[],
    //         nearmeDetails:{},
    //         userFromWebApp: true,
    //         redirectionLink: 'http://localhost:3000/#/Userlogin' // Chage the redirection link based on hosted url
    //       }
    //       Services.addUserForCommunity(userParams).then((res) => {
    //         // create new user by using onlly emailId
    //         if (res?.data?.status == 200) {
    //           params.userId = res?.data?.suggested_replies[0];
    //           // Update the same user with the additional information filled by user
    //           this.updateUserData(params);
    //         }else{
    //           this.setState({isLoading:false})
    //           swal({
    //             text: t("It seems you have already registered"),
    //             icon: "warning",
    //             button: t("Ok"),
    //           })
    //         }
    //       })
    //     }
    //   })
      
     
    // }

  }

  updateUserData(params) {
    console.log("updateUserData",params);
    params.profile["nickName"] = getLsData('UserName') ? getLsData('UserName') : ''
    params.profile["firstName"] = getLsData('UserName') ? getLsData('UserName') : ''
    params["userId"] = params["userId"] ? params["userId"] : getLsData("obj").userId;
    Services.updateApplicant(params).then((res) => {
      try {
        console.log("updateUserData res",res);
        if (res.data.status == 200) {
          setLsData("obj", {
            roleId: res.data.data.roleId,
            roleType: res.data.data.roleType,
            userId: res.data.data.userId,
            userType: res.data.data.userType,
          });
          this.setState({isLoading:false})
          this.setProfileCompletion();
          this.getUserDetail();
          this.props.history.push("/layout");
        }
      } catch (err) {
        console.log("err::", err);
        var erroObj = {
          communityuid: this.props.communityuid,
          component: "Onboardingslider",
          method: "updateUserData",
          error: err,
        };
        logError(erroObj);
      }
    });
  }

  loadOfflineData() {
    var that = this;
    OffileDb.getData("RegistrationForm").then(function (result) {
      if (!result.status && result.status != 404) {
        that.setState({
          questionlist: result.data,
        });
        that.loadOfflineRegDeatils();
        that.setState({
          isLoading: false,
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
      var id = "Applicantdeatils";
      OffileDb.setData(id, params);
      //self.props.history.push("/layout/survey");
    });
  }

  loadOfflineRegDeatils() {
    var that = this;
    OffileDb.getData("Applicantdeatils").then(function (formData) {
      if (!formData.status && formData.status != 404) {
        var questionArr = formData.data.registrationInfoList.registrationInfo;
        var questionlist = that.state.questionlist;
        questionlist.forEach((element) => {
          var quob = questionArr.filter(
            (obj) => obj.questionId == element.questionId
          );
          if (quob && quob.length > 0) {
            element["response"] = quob[0]["response"];
          }
        });
        that.setState({
          questionlist: questionlist,
          sliderLng: questionlist.length,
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
    });
  }

  updateCompletionPer(id, val, type) {
    dependentQuesArr[id] = val;
    this.setState({
      reintialise: true,
    });
    console.log(dependentQuesArr);
    this.showSubmitButton(type);
    this.calcultePercentage();
  }

  calcultePercentage() {
    setTimeout(() => {
      var len = document.getElementsByClassName("questionRow").length;
      var form = document.getElementById("registerform");
      var str = serialize(form);
      var obj = serialize(form, { hash: true });
      var counterlen = Object.keys(obj).length;
      var avg = 100 / len;
      var per = avg * counterlen;
      console.log(per, this.state.compleperc);
      this.setState({
        compleperc: per,
      });
      if (this.state.compleperc == 100) {
        setLsData("currentslideindex", 2)
      }
      this.setState({
        isLoading: false
      })
      this.props.setOnboardPernt(per);
    }, 500);
  }

  addGuestUser() {
    const { t } = this.props;
    var that=this
    this.setState({isLoading:true})
    var geoLocation =
      this.state.lat != "" && this.state.lat != null ? true : false;
    var FBuser = getLsData("FBuser");
    if (navigator.onLine) {
      let channelType = "";
      if (!window.cordova) {
        channelType = "webapp";
      }
      let uuid =
        getLsData("deviceuuid") != null ? getLsData("deviceuuid") : uuidv4();
      var geoLocation =
        this.state.lat != "" && this.state.lat != null ? true : false;
      setLsData("deviceuuid", uuid);
      var param = {
        communicationDetails: {
          fcmId: getLsData("fcmToken"),
          channel: channelType,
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
          isProfileComplete: this.state.compleperc >= 100 ? true : false,
        },
        preferredLanguageId: this.props.langId,
        geoLocation: geoLocation,
      };
      if (window.cordova) {
        param.deviceDetails["uuid"] = window.device.uuid;
        param.deviceDetails["cordova"] = window.device.cordova;
        param.deviceDetails["manufacturer"] = window.device.manufacturer;
        param.deviceDetails["model"] = window.device.model;
        param.deviceDetails["platform"] = window.device.platform;
        param.deviceDetails["serialNumber"] = window.device.uuid;
        param.deviceDetails["version"] = window.device.version;
        setLsData("deviceuuid", window.device.uuid);
      }

      if (FBuser != null) {
        param.profile["nickName"] = FBuser.displayName;
        param.profile["avtaar"] = FBuser.photoURL;
      }
      Nickname = getLsData("UserName");
      if (this.state.userPresent) {
        this.setProfileCompletion();
        this.registerInFirebase(Nickname);
        this.props.history.push("/layout");
      } else {
        console.log(param);
        Services.addApplicant(param)
          .then((res) => {
            try {
              if (res.data.status == 200) {
                setLsData("obj", {
                  roleId: res.data.data.roleId,
                  roleType: res.data.data.roleType,
                  userId: res.data.data.userId,
                  userType: res.data.data.userType,
                });
                //let regiscomplete =  getLsData('regiscomplete') != null ? getLsData('regiscomplete') : "false";
                //setLsData("regiscomplete", "false")
                this.getUserDetail();
                this.setProfileCompletion();
                this.props.history.push("/layout");
                that.setState({isLoading:false})

                this.registerInFirebase(Nickname);
              }
            } catch (err) {
              console.log("err::", err);
              var erroObj = {
                communityuid: this.props.communityuid,
                component: "Onboardingslider",
                method: "addGuestUser",
                error: err,
              };
              logError(erroObj);
            }
          })
          .catch((error) => {
            console.log("getRequest err>>", error);
            this.checkUserExist();
          });
      }
    } else {
      swal({
        title: t("Unstable internet connection"),
        text: t("please check network connection"),
        icon: "success",
        button: t("Ok"),
      }).then((val) => { });
    }
  }

  checkUserExist(param) {
    if (window.cordova) {
      var para = {
        communityId: this.props.communityuid,
        serialNumber: window.device.uuid, //param.deviceDetails.serialNumber,
      };
      Services.checkIfApplicantExists(para).then((res) => {
        try {
          if (res && res.data.status == 200) {
            setLsData("obj", {
              roleId: res.data.data.roleId,
              roleType: res.data.data.roleType,
              userId: res.data.data.userId,
              userType: res.data.data.userType,
            });
            this.getUserDetail();
            setLsData("deviceuuid", window.device.uuid);
            this.props.history.push("/layout");
          }
        } catch (err) {
          console.log("err::", err);
          var erroObj = {
            communityuid: this.props.communityuid,
            component: "Onboardingslider",
            method: "checkUserExist",
            error: err,
          };
          logError(erroObj);
        }
      });
    }
  }

  next() {
    this.slider.slickNext();
    setLsData("currentslideindex", this.state.activeSlide)
  }
  previous() {
    this.slider.slickPrev();
  }

  showSubmitButton(type) {
    setTimeout(() => {
      var len = document.getElementsByClassName("slick-slide").length - 1;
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
    var quesobj = this.state.questionlist.filter((obj) => obj.questionId == id);
    if (quesobj && quesobj.length > 0) {
      if (quesobj[0].dependentQuestion) {
        var dependentQueObj = quesobj[0].dependentQuestion.filter(
          (o) => o.selectedOption == val
        );
        if (dependentQueObj && dependentQueObj.length > 0) {
          if (
            this.state &&
            this.state.questionlist &&
            this.state.questionlist.length == 1
          ) {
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
    let values = element.response != undefined ? element["response"][0] : "";
    return (
      <div id={element.questionId} className="questionRow" key={slidercounter}>
        <OnboardingRegistration
          question={element}
          values={values}
          updatebottomsheet={this.updatebottomsheet}
          nearmeflag={false}
          nearmeDet={this.handleNearmeChange}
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
    );
  }

  getQuestionSlider() {
    var quslist = [];
    slidercounter = 0;
    dependentQueSet = [];
    this.state.questionlist.map((element) => {
      var elemet = element.questionList[0];
      let values = elemet.response != undefined ? elemet["response"][0] : "";
      quslist.push(this.getQuestion(elemet));
      this.getDependentQuestion(elemet);
    });

    dependentQueSet = dependentQueSet.filter(
      (thing, index, self) =>
        index === self.findIndex((t) => t.key === thing.key)
    );

    quslist.push(...dependentQueSet);
    quslist = quslist.sort((a, b) => a.key - b.key);
    return quslist;
  }

  getDependentQuestion(element) {
    if (
      element.dependentQuestionsList &&
      dependentQuesArr[element.questionId]
    ) {
      var dependentQueObj = element.dependentQuestionsList.filter(
        (o) => o.selectedOption == dependentQuesArr[element.questionId]
      );
      if (dependentQueObj && dependentQueObj.length > 0) {
        dependentQueObj.map((element2) => {
          dependentQueSet.push(this.getQuestion(element2));
          if (
            element2 &&
            element2.dependentQuestionsList &&
            element2.dependentQuestionsList.length > 0
          ) {
            this.getDependentQuestion(element2);
          }
        });
      }
    }
  }

  setProfileCompletion() {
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
      setLsData("regiscomplete", "true");
    } else {
      setLsData("regiscomplete", "false");
    }
    // }
  }

  getUserDetail() {
    if (navigator.onLine || !getLsData("FBuser")) {
      let Authuser = auth().currentUser;
      let userId = getLsData("obj").userId;
      let params = {
        communityId: this.props.communityuid,
        userId: userId,
      };

      console.log("userId>>", params);
      let LocalAvataarurl = getLsData("Avataarurl") ? getLsData("Avataarurl") : '';
      Services.getUserProfile(params).then((result) => {
        try {
          console.log("getUserProfile>>OnboardingSlider", result);
          if (result.data.status == 200) {
            result.data.data.registrationInfoList.registrationInfo.map((obj) => {
              if(obj.questionId == "282"){
                setLsData('userphonenum', obj.response[0]);
              }
            });
            console.log("Data", result.data.data, Authuser);
            setLsData("regiscomplete",result.data.data.profile.isProfileComplete)
            if (result.data.data.profile.nickName && Authuser == null) {
              let Avataarurl = result.data.data.profile.avtaar ? result.data.data.profile.avtaar : LocalAvataarurl;
              signInAnonymously()
                .then((res) => {
                  auth().onAuthStateChanged((user) => {
                    if (user) {
                      user
                        .updateProfile({
                          displayName: result.data.data.profile.nickName,
                          photoURL: Avataarurl,
                        })
                        .then(function (res) {
                          console.log("updateProfile resif>>", res);
                          setLsData("FBuser", {
                            photoURL: Avataarurl,
                            displayName: result.data.data.profile.nickName,
                            uid: user.uid,
                          });
                        })
                        .catch(function (error) {
                          console.log("updateProfile error>>", error);
                        });
                    } else {
                      console.log("error>>", user);
                    }
                  });
                })
                .catch((err) => console.log("err>>>", err));
            } else if (result.data.data.profile.nickName && Authuser != null) {
              Authuser.updateProfile({
                displayName: result.data.data.profile.nickName,
                photoURL: LocalAvataarurl,
              }).then(function (res) {
                // console.log("updateProfile reselse>>", res);
                setLsData("FBuser", {
                  photoURL: LocalAvataarurl,
                  displayName: result.data.data.profile.nickName,
                  uid: Authuser.uid,
                });
              });
            }else{
              this.registerInFirebase(getLsData("UserName"));
            }
          }
        } catch (err) {
          console.log("err::", err);
          var erroObj = {
            communityuid: this.props.communityuid,
            component: "Onboardingslider",
            method: "getUserDetail",
            error: err,
          };
          logError(erroObj);
        }
      });
    }
  }

  gotoNextPage() {
    this.props.history.push(`/layout`);
  }

  handleChangeImage = (event) => {
    console.log("handleChangeImage", event);
    this.setState({
      value: event.target.value,
    });
  };

  handleChange = (event) => {
    this.setState({
      value: event.target.value,
    });
    console.log("Avataarurl event.target.value", event.target.value);
    setLsData("Avataarurl", event.target.value)
  };

  getAvatarList() {
    let that = this;
    let cloudname = getLsData('cloundName')
    if (navigator.onLine) {
      let params = {
        communityId: that.props.communityuid,
        isactive: true,
      };
      OffileDb.getData("avatarlist").then(function (result) {
        console.log("avatarlist result>>", result);
        if (!result.status && result.status != 404) {
          that.setState({
            avatarList: result.data,
            isLoading: false,
          });
        } else {
          Services.getAvatarByCommunityId(params, "slowinternet").then(
            (res) => {
              try {
                that.setState({ isLoading: false });
                console.log("getAvatarList getUserProfile>>", res);
                var tempAvtar = res.data.data;
                tempAvtar.push({
                  communityId: that.props.communityuid,
                  id: 289,
                  nameOfAvatar: "image",
                  urlOfImage:
                    that.state.profilePic,
                });
                console.log("tempAvtar", tempAvtar);
                that.setState({
                  avatarList: tempAvtar,
                });
                OffileDb.setData("avatarlist", tempAvtar);
              } catch (err) {
                console.log("err::", err);
                var errorObj = {
                  component: "Onboardingslider",
                  method: "getAvatarList",
                  error: err,
                };
                logError(errorObj);
              }
            }
          );
        }
      });
    } else {
      that.loadOfflineAvatarlist();
    }
  }

  loadOfflineAvatarlist() {
    var that = this;
    OffileDb.getData("avatarlist").then(function (result) {
      console.log("avatarlist result>>", result);
      if (!result.status && result.status != 404) {
        that.setState({
          avatarList: result.data,
          isLoading: false,
        });
      }
    });
  }

  updateUrl(url, type) {
    console.log("url, type", url, type);
    console.log("this.state.avatarList", this.state.avatarList);
    this.state.avatarList.filter(function (avatar) {
      if (avatar.nameOfAvatar == "image") {
        avatar.urlOfImage = url;
      }
    });
    this.setState({
      value: url,
      profilePic: url,
    });
    setLsData("Avataarurl", url);
  }

  handleChangeName(event) {
    // console.log(event)
    this.setState({
      name: event.target.value,
    });
    setLsData("UserName", event.target.value)
  }

  clearLocalStorage() {
    var removeKeys = [
      'contentList', 
      'cmshistroy', 
      'currentslideindex',
      'datacleareddate', 
      'parentContentId',
      'isGreeted', 
      "obj", 
      "adminobj", 
      "tempuserobj", 
      "i18nextLng", 
      'BotInnit', 
      '_pouch_oneImpactDb', 
      "menuList", 
      "componentbgcolor", 
      "isTourOpen", 
      "_pouch_check_localstorage",
      'healthworkerflag',
      'isVoiceBotEnabled',
      'mapfilters',
      'knowyourrightsparentid',
      'Proximity',
      'GoogleProximity'
    ]
    removeKeys.forEach(obj => {
      removeLsData(obj)
    })
  }

  goToOnboarding = () => {
    var currentid = getLsData("templateID");
    var fcmToken = getLsData('fcmToken');
   // auth().signOut();
    OffileDb.deleteDatabse();
    this.clearLocalStorage();
    // this.props.history.push("/Onboarding");
    const myState = store.getState();
    if (myState.communityId) {
      this.props.history.push("/Onboarding");
    } else {
      // this.props.history.push("/CommunityList");
      this.props.history.push("/Onboarding");
    }
    this.props.history.push('/Onboarding')
  }

  render() {
    const { templateID } = this.props;
    const settings = {
      dots: false,
      infinite: false,
      speed: 500,
      slidesToShow: 1,
      swipeToSlide: true,
      adaptiveHeight: true,
      slidesToScroll: 1,
      fade: false,
      arrows: false,
      afterChange: (current) => this.afterChange(current),
      beforeChange: (current, next) => this.beforeChange(current, next),
    };
    var x = document.getElementById("toggler");
    if (x && templateID == 1 && this.state.activeSlide == 2) {
      x.style.display = "none";
    }else if (x && templateID == 1 && this.state.activeSlide == 1 && x.style.display === 'none'){
      x.style.display = "block";
    }
    const { t } = this.props;
    const Fragment = React.Fragment;

    if (this.state && this.state.questionlist && this.state.questionlist.length > 0) {
      var quslist = this.getQuestionSlider()
    } else if (!this.state.isLoading) {
      // quslist = <h5>{t('No data found')}</h5>
      quslist = <Customcircularprogress />
    }

    return (
      templateID == 1 ? (
        (this.state.isLoading?<Loader isLoading={this.state.isLoading}/>:
        <div>
          <div class="container">
            <div class="col-lg-10 mx-auto p-4">
              <div class="row d-flex align-items-center justify-content-center headerlogorowdiv">
                  <div class="d-inline w-fitcontent">
                      <img src={imgUrl.logo1} class="img-fluid"/>
                      <img src={imgUrl.logo2} class="img-fluid"/>
                      <img src={imgUrl.logo3} class="img-fluid"/>
                  </div>
              </div>
            </div>
          </div>

          <Grid container spacing={2} className="mx-auto p-5 pt-4">
            <Grid item xs={12}>
              <p class="text-center mb-0 apptitle">FORM ADUAN <br/>
                        BAGI PASIEN DAN PENYINTAS TBC
              </p>
            </Grid>
          </Grid>

        <div className="newregpage onboardingsliderpage">
          {/* <div className="benfslidertopsection">
            <Grid container spacing={2} className="gridcontainer">
              <div className="newregpagetopheader w-100">
                <Grid container spacing={2} className="gridcontainer">
                  <Grid item xs={2} className="d-flex align-items-center" onClick={() => this.handleBackClick()}>
                    <NavigateBeforeIcon></NavigateBeforeIcon>
                  </Grid>
                  <Grid item xs={8} className="text-center">
                    <img className="" src={this.state.headerLogo} />
                  </Grid>
                  <Grid item xs={2}></Grid>
                </Grid>
              </div>
            </Grid>
            <Grid
              container
              spacing={2}
              className="gridcontainer progressbarholder"
            >
              <Grid item xs={12}>
                <Progressbarpage></Progressbarpage>
              </Grid>
            </Grid>
          </div> */}
          <div className="sliderpagecontent">
            <Grid
              container
              spacing={2}
              className="gridcontainer regquestionholderdiv"
            >
              <div className="w-100 getstartedholder">
                <Grid
                  container
                  spacing={2}
                  className="gridcontainer getstartedsection onboarding"
                >
                  <Grid item xs={12}>
                    {/* <Slider {...settings} ref={(c) => (this.slider = c)}> */}
                     
                      <div className="onboarding-page fulllengthpage selectlangpage">
                        <div className="gridcontainer">
                          
                          <Grid container spacing={3} className="gridcontainer">
                            <Grid
                              item
                              xs={12}
                              className="onboardingsliderdivcontent onboardingscrollcontent"
                            >
                               <div className="whitebgdiv">
                        <p className="regformtitle">
                          {t("Lets have a username")}
                        </p>
                        {/* <p> <TextField id="standard-basic" label="" defaultValue="Ex. John Doe" /></p>  */}
                        <TextField
                          id="standard-helperText"
                          className="textfieldwrap"
                          multiline
                          placeholder={t("Ex John Doe")}
                          maxRows={Infinity}
                          value={this.state.name}
                          onChange={this.handleChangeName}
                        />
                      </div>
                      <div className="whitebgdiv">
                        <p className="regformtitle">{t('Please choose an avatar')}</p>
                        <Grid item xs={12} className="profileformholder">
                          <FormControl component="fieldset">
                            <RadioGroup
                              aria-label="gender"
                              name="gender1"
                              value={this.state.value}
                              onChange={this.handleChange}
                              className="avatarmainholder"
                            >
                              {this.state.avatarList.map((imgObj) => {
                                return (
                                  <p className="d-flex">
                                    {imgObj.nameOfAvatar != "image" ? (
                                      <FormControlLabel
                                        value={imgObj.urlOfImage}
                                        control={<Radio />}
                                        label=""
                                      />
                                    ) : (
                                      ""
                                    )}
                                    <div className="avatar-img avatar-img-wrap">
                                      <img
                                        className="avatar-img"
                                        src={imgObj.urlOfImage ? imgObj.urlOfImage : this.state.cameraicon}
                                      />
                                      {imgObj.nameOfAvatar == "image" ? (
                                        <EvidenceCapture
                                          updateUrl={this.updateUrl}
                                        />
                                      ) : (
                                        ""
                                      )}
                                    </div>
                                  </p>
                                );
                              })}
                            </RadioGroup>
                          </FormControl>
                        </Grid>
                      </div>
                              <div className="onboardingslider-container">
                                <form id="registerform" onSubmit={this.handleSubmit}>
                                  <div className="reg-form-wrap">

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

                                  </div>
                                  <Grid container spacing={3} className="regsubmit-wrap">
                                    <Grid
                                      item
                                      xs={12}
                                      className="text-center registaionsubmit"
                                    >
                                    
                                    </Grid>
                                    <div className="w-100 text-center">
                                        <Button
                                          type="submit"
                                          color="primary"
                                          disableElevation
                                          className="skipbtn w-50percent skipblockbtnorange"
                                        >
                                          <Trans>
                                            <span>{t("Submit")} </span>{" "}
                                          </Trans>
                                        </Button>
                                      </div>
                                  </Grid>

                                </form>
                              </div>
                            </Grid>
                          </Grid>
                        </div>
                      </div>
                    {/* </Slider> */}
                  </Grid>
                </Grid>
              </div>
            </Grid>
            {/* <div className="skip-block">
              <p className="text-center mt-0px">
                <button
                  className="getstartedbtn"
                  id="toggler"
                  onClick={() => this.next()}
                >
                  {t("Next")}
                </button>
              </p>
              <p>
                <a
                  className="skiplinkbtn"
                  onClick={() => this.addGuestUser()}
                >
                  {t("Skip")}<NavigateNextIcon></NavigateNextIcon>
                </a>
              </p>
            </div> */}
          </div>
        </div>
        <Grid container spacing={2} className="mx-auto p-5 pt-4 mt-3 pt-3">
          <Grid item xs={12} className="hotlinelink">
            <Link onClick={() => this.goToOnboarding()}>
              <p class="text-center" className="homelinkredbtn hotlinebtn">
                <ExitToAppIcon></ExitToAppIcon>
                <span>Kembali ke Beranda</span>
              </p>
            </Link>
          </Grid>
        </Grid>

        <Grid container spacing={2}>
            <Grid item xs={12} className="row d-flex justify-content-center mb-3">
              <p class="footertext">ⓒ 2022 POP TB Indonesia. All Rights Reserved</p>
            </Grid>
        </Grid>
        </div>
        )
      ) : (
        (this.state.isLoading?<Loader isLoading={this.state.isLoading}/>:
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
                  <form id="registerform" onSubmit={this.handleSubmit} className={this.state.isOpened ? "lastslide" : ""}>
                    <Slider {...settings} ref={(c) => (this.slider = c)}>
                      <div>
                        <p className="regformtitle">
                          {t("Lets have a username")}
                        </p>
                        {/* <p> <TextField id="standard-basic" label="" defaultValue="Ex. John Doe" /></p> */}
                        <TextField
                          id="standard-helperText"
                          className="textfieldwrap"
                          multiline
                          placeholder={t("Ex John Doe")}
                          maxRows={Infinity}
                          value={this.state.name}
                          onChange={this.handleChangeName}
                        />
                      </div>
                      <div>
                        <p className="regformtitle">{t('Please choose an avatar')}</p>
                        <Grid item xs={12} className="profileformholder">
                          <FormControl component="fieldset">
                            <RadioGroup
                              aria-label="gender"
                              name="gender1"
                              value={this.state.value}
                              onChange={this.handleChange}
                              className="avatarmainholder"
                            >
                              {this.state.avatarList.map((imgObj) => {
                                return (
                                  <p className="d-flex">
                                    {imgObj.nameOfAvatar != "image" ? (
                                      <FormControlLabel
                                        value={imgObj.urlOfImage}
                                        control={<Radio />}
                                        label=""
                                      />
                                    ) : (
                                      ""
                                    )}
                                    <div className="avatar-img avatar-img-wrap">
                                      <img
                                        className="avatar-img"
                                        src={imgObj.urlOfImage}
                                      />
                                      {imgObj.nameOfAvatar == "image" ? (
                                        <EvidenceCapture
                                          updateUrl={this.updateUrl}
                                        />
                                      ) : (
                                        ""
                                      )}
                                    </div>
                                  </p>
                                );
                              })}
                            </RadioGroup>
                          </FormControl>
                        </Grid>
                      </div>
                      {quslist}
                    </Slider>
                    {this.state.isOpened && (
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
                                <span>{t("Next")} </span>{" "}
                              </Trans>
                            </Button>
                          </div>
                        </Grid>
                      </Grid>
                    )}
                  </form>
                </div>
              </Grid>
              {!this.state.isOpened && (
                <div className="reg-slide-next-btn-holder">
                  <div className="reg-slide-next-btn text-center">
                    <a className="skipbtn w-50percent" onClick={() => this.next()}
                    >
                      <Trans>
                        <span>{t("Next")} </span>{" "}
                      </Trans>
                    </a>
                  </div>
                </div>)}
              {!this.state.isOpened && (
                <Grid item xs={12} className="text-center skipbtnholder zero">
                  <div className="getstarted-btn-holder">
                    {/* <Link to="/Thankspage1"> */}
                    {/* <Button
                      variant=""
                      color="primary"
                      disableElevation
                      className="skipbtn"
                      onClick={() => this.addGuestUser()}
                    >
                      <Trans> {t("Skip")} </Trans>
                    </Button> */}
                    {/* </Link> */}
                  </div>
                </Grid>
              )}
            </Grid>
          </div>
        </div>)
      )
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
