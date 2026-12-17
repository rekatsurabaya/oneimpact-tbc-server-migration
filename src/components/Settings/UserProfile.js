import React, { Component } from "react";
import { withTranslation} from "react-i18next";
import { v4 as uuidv4 } from "uuid";
import swal from "sweetalert";
import imgUrl from "../../assets/images/imageUrl";
import Loader from "../loaders/loader";
import EvidenceCapture from "../Chat/EvidenceCapture";
import FormControlLabel from "@material-ui/core/FormControlLabel";
import Radio from "@material-ui/core/Radio";
import RadioGroup from "@material-ui/core/RadioGroup";
import FormLabel from "@material-ui/core/FormLabel";
import WifiOffIcon from '@material-ui/icons/WifiOff';
import serialize from "form-serialize";
import Grid from "@material-ui/core/Grid";
import Card from '@material-ui/core/Card';
import Button from "@material-ui/core/Button";
import FormGroup from "@material-ui/core/FormGroup";
import FormControl from "@material-ui/core/FormControl";
import TextField from "@material-ui/core/TextField";
import { connect } from "react-redux";
import { withRouter } from "react-router-dom";
import { withTheme } from "@material-ui/core/styles";
import { logError, signInAnonymously } from "../../helpers/auth";
import { auth } from "../../service/firebase";
import ApiServices from "../../api/api";
import UserProfileQuestionnaire from "./UserProfileQuestionnaire";
import OffileDb from '../../config/pouchDB';
import {setLsData, getLsData, removeLsData}  from "../../service/lsencryption";
import { gaLogEvent, gaLogScreen } from "../../helpers/analytics";

let userType = '';
let age = '';
let gender = '';
let nearme = null;
let facility = null;
let checkvalidation = true;
let dependentQueSet = [];
let Nickname = '';
let dependentQuesArr = {};
let slidercounter = 0;

class UserProfile extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isLoading: true,
      lat: '',
      lng: '',
      userDetails: [],
      questionlist: [],
      questions: [],
      avatarList: [],
      img: [],
      name: "",
      value: "",
      userid: "",
      userProfile: {},
      profilePic: "",
      reintialise: true,
      compleperc: 0,
      getHospitalname: [],
      getRegionName: [],
      hospitalId: 0,
      regionvalue: null,
      hospitalname: "",
      hospitaladdress: "",
      cameraicon: imgUrl.cameraicon,
    };
    this.handleSubmit = this.handleSubmit.bind(this)
    this.clearLocalStorage = this.clearLocalStorage.bind(this);
    this.saveApplicantdeatils = this.saveApplicantdeatils.bind(this)
    this.onChangescheck = this.onChangescheck.bind(this)
    this.syncOnlineData = this.syncOnlineData.bind(this);
    this.checkMandatory = this.checkMandatory.bind(this);
    this.checkDependentMandatory = this.checkDependentMandatory.bind(this);
    this.calcultePercentage = this.calcultePercentage.bind(this);
    this.setProfileCompletion=this.setProfileCompletion.bind(this);
    this.handlechange = this.handlechange.bind(this);
    this.handleRegionChange = this.handleRegionChange.bind(this);
    this.updatebottomsheet = this.updatebottomsheet.bind(this);
    this.handleChangeName = this.handleChangeName.bind(this);
    this.handleChange = this.handleChange.bind(this);
    this.updateUrl = this.updateUrl.bind(this);
  }


  componentDidMount() {
    gaLogEvent("Settings User Profile", '', '');
    gaLogScreen("UserProfile");
    OffileDb.setDatabase()
    dependentQueSet = [];
    this.checkIsOfflineProfile()
    this.getCurrentLocation()
    this.getFacilityList()
    this.getRegionList()
    this.getUserDeatils()
    this.getRegistrationForm()
    this.calcultePercentage()
    let avatar = [];
    Object.keys(imgUrl).map((imgKey) => {
      if (imgKey.includes("avatar")) {
        avatar.push({
          name: imgKey,
          url: imgUrl[imgKey],
        });
      }
    });

    this.setState(
      {
        img: avatar,
        isLoading: false,
      },
      () => {
        this.getUserDetail();
      }
    );
    let userId = null;
    console.log("patientobj", getLsData('patientobj'))
    if (getLsData('patientobj') && getLsData('patientobj') != undefined) {
      userId = getLsData('patientobj').id
    } else {
      userId = getLsData("obj").userId
    }
    var param = {
      "communityId": this.props.communityuid,
      "userId": userId
    }
    ApiServices.getUserProfile(param).then((res) => {
      try{
        console.log("getUserProfile>>", res);
        if ((res?.data?.status == 200) && res.data?.data) {
          console.log("getUserProfile",res.data.data);
          setLsData("UserName", res.data.data.profile && res.data.data.profile.nickName)
          OffileDb.setData("ChatUserDetails", res.data.data)
        }
      }catch(err){
        console.log("err::", err)
        var errorObj = {
          component: 'UserProfile',
          method: 'componentDidMount',
          error: err
        }
        logError(errorObj);
      }
    });
  }

  checkIsOfflineProfile() {
    var that = this;
    const { t } = this.props;
    OffileDb.getData('OfflineProfileDatat').then(function (result) {
      if (!result.status && result.status != 404) {
        if (navigator.onLine) {
          swal({
            text: t("Offline data detected. Do you want to sync your prodile?"),
            icon: "warning",
            buttons: {
              confirm: {
                text: t("Yes"),
                value: true,
                visible: true,
                className: "",
                closeModal: true
              },
              cancel: {
                text: t("No"),
                value: false,
                visible: true,
                className: "",
                closeModal: true,
              }
            }
          }).then((val) => {
            if (val) {
              that.callUpdateApiData(result.data[0])
            }
          });
        }
      }
    })
  }

  //to get regions list data
  getRegionList() {
    let that = this;
    var param = {
      communityId: that.props.communityuid,
    };
    console.log("regionlistparams>>", param);
    if (navigator.onLine) {
      ApiServices.getRegionListForNearmeByCommunityId(param).then((res) => {
        try {
          console.log("getRegionListForNearmeByCommunityId", res);
          if (res.data && res.data != "null" && res.data.status == 200) {
            console.log();
            that.setState({
              getRegionName: res.data.data,
            });
            }
          } catch (err) {
              console.log("err::", err);
              var errorObj = {
                component: 'UserProfile',
                method: 'getRegionList',
                error: err
              }
              logError(errorObj);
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
    //   navigator.geolocation.getCurrentPosition(function (position) {
        // console.log("position:", position);
        // arr = [position.coords.latitude, position.coords.longitude];
        // console.log("arr::", arr);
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
                  var errorObj = {
                    component: 'UserProfile',
                    method: 'getFacilityList',
                    error: err
                  }
                  logError(errorObj);
              }
          });
        }
    //   });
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
    var errorObj = {
      component: 'UserProfile',
      method: 'handlechange',
      error: err
    }
    logError(errorObj);
    console.log(err);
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
    var errorObj = {
      component: 'UserProfile',
      method: 'handleRegionChange',
      error: err
    }
    logError(errorObj);
    console.log(err);
  }
}

updatebottomsheet(i) {
  if (this.props.updatebottomsheet) {
    this.props.updatebottomsheet(i);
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
          });
        },
        null,
        options
      );
    }
  }

  syncOnlineData(){
    this.componentDidMount();
  }

  getRegistrationForm() {
    var that = this;
    let tempquestions = [];
    if (navigator.onLine) {
      var param = {
        communityId: that.props.communityuid,
        languageId: that.props.langId,
      };
      console.log(param)
      OffileDb.getData("registrationQuestions").then(function (result) {
        console.log("registrationquestions result>>",result)
        if (!result.status && result.status != 404) {
          that.setState({
            questionlist: result.data,
          });
          result.data.map((sObj) => {
            sObj.questionList.map((Obj) => {
              tempquestions.push(Obj)
            });
          });
          that.setState({
            questions: tempquestions
          })
          console.log(tempquestions, that.state.questions)
          let nearmetypeques = that.state.questions.filter(o => o.type === "nearme")
          if(nearmetypeques[0] && nearmetypeques[0].type == "nearme"){
            that.getFacilityList();
          }  
          let facilitytypeques = that.state.questions.filter(o => o.type === "facility")
          if(facilitytypeques[0] && facilitytypeques[0].type == "facility"){
            that.getRegionList();
          }
          console.log(tempquestions,that.state.questions,nearmetypeques,facilitytypeques)
        } else {
          ApiServices.getRegistrationQuestions(param).then((data) => {
            try {
              if (data.data.status == 200) {
                if (data && data.data && data.data.data && data.data.data.length > 0) {
                  that.setState({
                    questionlist: data.data.data,
                  });
                  OffileDb.setData("registrationQuestions", data.data.data)
                  that.state.questionlist.map((sObj) => {
                    sObj.questionList.map((Obj) => {
                      tempquestions.push(Obj)
                    });
                  });
                  that.setState({
                    questions: tempquestions
                  })
                  console.log(tempquestions, that.state.questions)
                  let nearmetypeques = that.state.questions.filter(o => o.type === "nearme")
                  if(nearmetypeques[0] && nearmetypeques[0].type == "nearme"){
                    that.getFacilityList();
                  }  
                  let facilitytypeques = that.state.questions.filter(o => o.type === "facility")
                  if(facilitytypeques[0] && facilitytypeques[0].type == "facility"){
                    that.getRegionList();
                  }
                  console.log(tempquestions,that.state.questions,nearmetypeques,facilitytypeques)
                }
              }
            } catch (err) {
              console.log("Error::", err);
              var errorObj = {
                component: 'UserProfile',
                method: 'getRegistrationForm',
                error: err
              }
              logError(errorObj);
            }
          });
        }
      });
    } else {
      that.loadOfflineRegistrationFormData()
    }
  }

  loadOfflineRegistrationFormData() {
    var that = this;
    OffileDb.getData("registrationQuestions").then(function (result) {
      console.log("registrationquestions result>>",result)
      if (!result.status && result.status != 404) {
        that.setState({
          questionlist: result.data,
        });
      }
    });
  }

  getUserDeatils() {
    var that = this;
    let userId = null;
    console.log("patientobj", getLsData('patientobj'))
    if (getLsData('patientobj') && getLsData('patientobj') != undefined) {
      userId = getLsData('patientobj').id
    } else {
      userId = getLsData("obj").userId
    }
    var param = {
      "communityId": that.props.communityuid,
      "userId": userId
    }
    if (navigator.onLine) {
      if(getLsData('patientobj') && getLsData('patientobj') != undefined){
        ApiServices.getUserProfile(param,'slowinternet').then((res) => {
          if (res.status == 200) {
            console.log(res.data.data)
            that.getDependentObj(res.data.data)
            that.setState({ userDetails: res.data.data, isLoading: false });
            OffileDb.setData("userDetails", res.data.data)
          }
        });
      }else{
        OffileDb.getData("userDetails").then(function (result) {
          console.log("userdetails result>>",result)
          if (!result.status && result.status != 404) {
            that.setState({
              userDetails: result.data,
              isLoading: false
            });
          } else {
            ApiServices.getUserProfile(param,'slowinternet').then((res) => {
              if (res.status == 200) {
                console.log(res.data.data)
                that.getDependentObj(res.data.data)
                that.setState({ userDetails: res.data.data, isLoading: false });
                OffileDb.setData("userDetails", res.data.data)
              }
            });
          }
        });
      }
    } else {
      that.loadOfflineUserDetailsData()
    }

  }

  loadOfflineUserDetailsData() {
    var that = this;
    OffileDb.getData("userDetails").then(function (result) {
      console.log("userdetails result>>",result)
      if (!result.status && result.status != 404) {
        that.setState({
          userDetails: result.data,
          isLoading: false
        });
      }
    });
  }

  getDependentObj(res) {
    console.log("res.registrationInfoList",res.registrationInfoList)
    if (res.registrationInfoList != null && res.registrationInfoList.registrationInfo) {
      res.registrationInfoList.registrationInfo.forEach(obj => {
        if (obj && obj.dependentQuestionsList && obj.dependentQuestionsList.length > 0) {
          dependentQuesArr[obj.questionId] = obj.response[0];
          this.getnthDependent(obj.dependentQuestionsList);
        }
      })
    }
    console.log(dependentQuesArr)
  }

  getnthDependent(depend){
    try{
      depend.forEach( o => {
        if (o && o.dependentQuestionsList && o.dependentQuestionsList.length > 0) {
          dependentQuesArr[o.questionId] = o.response[0];
          this.getnthDependent(o.dependentQuestionsList);
        }
      })
    }catch(err){
      console.log(err)
    } 
  }

  getRegistrationInfo() {
    var registList = []
    slidercounter = 0;
    dependentQueSet = []
    this.state.questionlist.map(qobj => {
      var obj = qobj.questionList[0]
      var selectValue = obj.type == "checkbox" ? [] : '';
      if (this.state.userDetails.registrationInfoList != null) {
        selectValue = this.getSeelectedValues(obj)
        var reginfo = this.state.userDetails?.registrationInfoList?.registrationInfo?.filter(o => o.questionId == obj.questionId)
      }
      registList.push(this.renderQuestion(obj, selectValue))

      //if (reginfo && reginfo.length > 0) {
      this.getDependentQuestion(obj, selectValue, reginfo)
      //}
    })


    dependentQueSet = dependentQueSet.filter((thing, index, self) =>
      index === self.findIndex((t) => (
        t.key === thing.key
      ))
    )

    registList.push(...dependentQueSet)
    registList = registList.sort((a, b) => a.key - b.key);
    return registList
  }

  getDependentQuestion(element, selectValue, reginfo) {
    if (element.dependentQuestionsList && dependentQuesArr[element.questionId]) {
      var dependentQueObj = element.dependentQuestionsList.filter(o => o.selectedOption == dependentQuesArr[element.questionId])

      if (dependentQueObj && dependentQueObj.length > 0) {
        dependentQueObj.map((element2) => {
          var dselectValue = '';
          if (reginfo && reginfo.length > 0) {
            var depenObj = reginfo[0].dependentQuestionsList.filter(o => o.questionId == element2.questionId);
            if (depenObj && depenObj.length > 0) {
              depenObj[0]["questionType"] = depenObj[0]["questionType"] ? depenObj[0]["questionType"] : element2.type
              dselectValue = this.getSeelectedDependantValues(depenObj)
            }
          }
          dependentQueSet.push(this.renderQuestion(element2, dselectValue));
          this.getDependentQuestion(element2,dselectValue,depenObj)
        })
      }
    }
  }

  // getDependentQuestion(element, selectValue, reginfo) {
  //   console.log(element)
  //   if (element.dependentQuestionsList && reginfo) {
  //     var dependentQueObj = element.dependentQuestionsList.filter(o => o.selectedOption == selectValue)
  //     if (dependentQueObj.length > 0) {
  //       dependentQueObj.map((element2) => {
  //         var depenObj = reginfo[0].dependentQuestionsList.filter(o => o.questionId == element2.questionId)
  //         if (depenObj.length > 0) {
  //           var dselectValue = this.getSeelectedDependantValues(depenObj)
  //           dependentQueSet.push(this.renderQuestion(element2, dselectValue));
  //           this.getDependentQuestion(element2, dselectValue, depenObj)
  //         }

  //       })
  //     }
  //   }
  // }

  getSeelectedValues(obj) {
    var reginfo = this.state.userDetails?.registrationInfoList?.registrationInfo?.filter(o => o.questionId == obj.questionId)
    if (reginfo && reginfo.length > 0) {
      return obj.type == "checkbox" ? [...new Set(reginfo[0]['response'])] : reginfo[0]['response'][0]
    } else {
      return obj.type == "checkbox" ? [] : '';
    }
  }

  getSeelectedDependantValues(depenObj) {
    if (depenObj && depenObj.length > 0) {
      return depenObj[0].questionType == "checkbox" ? [...new Set(depenObj[0]['response'])] : depenObj[0]['response'][0]
    } else {
      return depenObj[0].questionType == "checkbox" ? [] : '';
    }
  }

  handleSubmit(event) {
    event.preventDefault();
    checkvalidation = true;
    let { questionlist } = this.state;
    const { t } = this.props;
    const form = event.target;
    var str = serialize(form);
    var obj = serialize(form, { hash: true });
    var Qtype = ['radio', 'checkbox', 'dropdown', "nearme", "facility"]
    // if (Object.keys(obj) && Object.keys(obj).length == 0) {
    //   swal({
    //     title: t("Please select atleast one option"),
    //     icon: "error",
    //     button: "Ok",
    //   })
    //   return;
    // }


    let registrationInfo = [];

    questionlist.map(qobj => {
      var questionobj = qobj['questionList'][0]

      if (obj[questionobj.questionId]) {
        /*start condition for usertype */
        var qname = questionobj?.name?.toLowerCase();
        var qtype = questionobj?.type?.toLowerCase()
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

        // if(questionobj.questionId == 5) {
        //   obj[questionobj.questionId] = obj[questionobj.questionId].split(',')
        // } 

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

        questionobj.questionType = questionobj.type

        if(questionobj.type === "number"){
          console.log("country code userprofile", getLsData('countrycode'));
          let countryCode = (getLsData('countrycode'));
          console.log("country code", countryCode);
          let tempArr = countryCode.split(" ")
          console.log("split", tempArr);
          console.log("split numn", String(tempArr[1]) + obj[questionobj.questionId]);
          questionobj["response"] = [tempArr[1] + obj[questionobj.questionId]];
        } 

        registrationInfo.push(questionobj)
      }
    })
    if (this.checkMandatory(questionlist)) {
      if(this.state.compleperc < 100){
        swal({
          text: t("It seems that you have not filled your profile entirely"),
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
    // this.saveApplicantdeatils(registrationInfo, userType, age, gender, Nickname);

  }

  clearLocalStorage() {
    var removeKeys = [
      'contentList', 
      'parentContentId',
      'cmshistroy', 
      'currentslideindex',
      'datacleareddate', 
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
      'FBuser',
      'knowyourrightsparentid',
      'Proximity',
      'GoogleProximity'
    ]
    if(removeKeys){
      removeKeys.forEach(obj => {
        removeLsData(obj)
      })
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
      obj.questionType = obj.type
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
      console.log("obj", obj, formObj)
      if (formObj[id] != undefined) {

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

  checkValidation(questionobj) {
    console.log(questionobj)
    if (questionobj && questionobj.validations != null && questionobj.validations.length > 0) {
      if (questionobj.validations[0].validationType == "Verify") {
        if (questionobj.response != undefined && questionobj.validations[0].validationValues[1] != questionobj.response[0]) {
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

  saveApplicantdeatils(registrationInfo, userType, age, gender, Nickname) {
    // let Nicknamee = Nickname ? Nickname : ((this && this.state && this.state.userDetails && this.state.userDetails.profile && this.state.userDetails.profile.nickName) ? this.state.userDetails.profile.nickName : "");
    let uuid = uuidv4();
    const { t } = this.props;
    let self = this;
    let Nicknamee = getLsData('UserName') ? getLsData('UserName') : self.state.name;
    let avtaare = getLsData('Avataarurl') ? getLsData('Avataarurl') : self.state.value;
    setLsData("deviceuuid", uuid);
    let userid = null;
    if (getLsData('patientobj') && getLsData('patientobj') != 'undefined') {
      // if(getLsData('patientobj').userId) {
      //   userid = getLsData('patientobj').userId
      // } else 
      userid = getLsData('patientobj').id
    } else {
      userid = getLsData("obj").userId
    }
    let params = {
      communityId: this.props.communityuid,
      // deviceDetails: {
      //   serialNumber: uuid,
      // },
      preferredLanguageId: this.props.langId,
      profile: {
        age: age,
        gender: gender,
        avtaar: self.state.value ? self.state.value : getLsData('Avataarurl'),
        nickName: getLsData('UserName') ? getLsData('UserName') : self.state.name,
        // nickName: Nicknamee,
        // avtaar: (this && this.state && this.state.userDetails && this.state.userDetails.profile && this.state.userDetails.profile.nickName) ? this.state.userDetails.profile.nickName : "",
        location: {
          coordinates: [this.state.lat, this.state.lng],
          type: "point",
        },
        isProfileComplete:this.state.compleperc >= 100? true : false
      },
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
      registrationInfoList: {
        registrationInfo: registrationInfo
      },
      userId: userid,
      geoLocation: false
    }

    if (checkvalidation) {
      params.userType = userType;
    }
    // param.profile = Object.assign({}, obj, param.profile);
    console.log(params);
    if (navigator.onLine) {
      this.callUpdateApiData(params)
    } else {
      this.saveOfflineProfileData(params)
    }

    if (Nicknamee && avtaare) {
      signInAnonymously().then((res) => {
        auth().onAuthStateChanged((user) => {
          if (user) {
            user.updateProfile({
              displayName: Nicknamee,
              photoURL: getLsData('Avataarurl') ? getLsData('Avataarurl') : self.state.value,
            }).then(function (res) {
              console.log("updateProfile res>>", res);
              setLsData('FBuser', {
                photoURL: getLsData('Avataarurl') ? getLsData('Avataarurl') : self.state.value,
                displayName: Nicknamee,
                uid: user.uid
              })
            }).catch(function (err) {
              var errorObj = {
                component: 'UserProfile',
                method: 'saveApplicantdeatils',
                error: err
              }
              logError(errorObj);
              console.log("updateProfile error>>", err);
            });
          } else {
            console.log("error>>", user);
          }
        });
      }).catch((err) => console.log("err>>>", err));
    }

  }

  callUpdateApiData(params) {
    console.log(params)
    const { t } = this.props;
    ApiServices.updateApplicant(params).then((res) => {
      try {
        console.log("callUpdateApiData res", res.data.data.profile.avtaar);
        if (res.data.status == 200) {
          setLsData('obj', {
            roleId: res.data.data.roleId,
            roleType: res.data.data.roleType,
            userId: res.data.data.userId,
            userType: res.data.data.userType,
          })
          if(res?.data?.data?.profile?.avtaar){
            setLsData('Avataarurl', res.data.data.profile.avtaar);
          }
          OffileDb.setData("avatarlist", this.state.avatarList);
          this.setProfileCompletion();
          OffileDb.setData("userDetails", res.data.data)
          OffileDb.setData("UserProfileDetails", res.data.data)
          swal({
            title: t("Successfully updated"),
            icon: "success",
            button: t("Ok"),
          }).then((val) => {
            OffileDb.removeData('OfflineProfileDatat')
            OffileDb.removeData('UserProfileDetails');
            
            // conditional redirection after profile filling
            if(this.props?.location?.state?.redirectionPage){
              // this.props.history.push("/layout/"+ this.props?.location?.state?.redirectionPage);
              this.props.history.push({
                pathname:"/layout",
                state:{
                  redirectionPage: this.props?.location?.state?.redirectionPage
                }
              });
            }else{
              getLsData('patientobj') ? this.props.history.push('/layout/patientmenuscreen') : (this.props.location.serviceuserprofile == true ? this.props.history.push("/layout/services") : this.props.history.push("/layout"));
            }

          });
        }
      } catch (err) {
        console.log("Error::", err);
        var errorObj = {
          component: 'UserProfile',
          method: 'callUpdateApiData',
          error: err
        }
        logError(errorObj);
      }
    });
  }

  saveOfflineProfileData(params) {
    var self = this;
    const { t } = this.props;
    swal({
      title: t("Unstable internet connection"),
      text: t("Profile save in offline mode"),
      icon: "success",
      button: t("Ok"),
    }).then((val) => {
      OffileDb.setData('OfflineProfileDatat', [params])
    });

  }

  onChangescheck(id, val, type) {
    dependentQuesArr[id] = val;
    console.log(dependentQuesArr)
    this.setState({
      reintialise: true,
    });
    this.calcultePercentage()
  }

  syncOnlineData(){
    this.componentDidMount();
  }
  
    getUserDetail() {
      let that = this;
      if(navigator.onLine){
      let userId = getLsData("obj").userId;
      let params = {
        communityId: that.props.communityuid,
        userId: userId,
      };
      that.setState({ isLoading: true });
      console.log('userId>>', params)
      OffileDb.getData("ChatUserDetails").then(function (result) {
        console.log("ChatUserDetails result>>",result)
        if (result && !result.error) {
          that.setState({
            userProfile: result.data.profile,
            name: getLsData('UserName') ? getLsData('UserName') : (result.data.profile && result.data.profile.nickName),
            value: getLsData('Avataarurl') ? getLsData('Avataarurl') : (result.data.profile && result.data.profile.avtaar),
            profilePic: getLsData('Avataarurl') ? getLsData('Avataarurl') : (result.data.profile && result.data.profile.avtaar),
            isLoading: false
          });
        }else{
          ApiServices.getUserProfile(params).then((res) => {
            try{
              console.log("getUserProfile>>", res);
              if ((res?.data?.status == 200) && res.data?.data) {
                that.setState({
                  userProfile: res.data.data.profile,
                  name: getLsData('UserName') ? getLsData('UserName') : (res.data.data.profile && res.data.data.profile.nickName),
                  value: getLsData('Avataarurl') ? getLsData('Avataarurl') : (res.data.data.profile && res.data.data.profile.avtaar),
                  profilePic: getLsData('Avataarurl') ? getLsData('Avataarurl') : (res.data.data.profile && res.data.data.profile.avtaar),
                });

              
               

                setLsData("regiscomplete",result.data.data.profile.isProfileComplete)
                OffileDb.setData("ChatUserDetails", res.data.data)
      
                if (
                  res.data.data.profile &&
                  that.nickNameInput &&
                  that.nickNameInput.current != null
                ) {
                  that.nickNameInput.value = res.data.data.profile
                    ? res.data.data.profile.nickName
                    : "";
                  if (that.nickNameInput.value) {
                    that.nickNameInput.focus();
                  }
                }
              }
            }catch(err){
              console.log("err::", err)
              var errorObj = {
                component: 'UserProfile',
                method: 'getUserDetail',
                error: err
              }
              logError(errorObj);
            }
          });
        }
      });
      that.setState({
        userid: userId,
      });
      that.getAvatarList();
    }else{
      that.loadOfflineChatUserDetailsData();
    }
  }
  
  loadOfflineChatUserDetailsData() {
    var that = this;
    OffileDb.getData("ChatUserDetails").then(function (result) {
      console.log("ChatUserDetails result>>",result)
      if (result && !result.error) {
        that.setState({
          userProfile: result.data.profile,
          name: getLsData('UserName') ? getLsData('UserName') : (result.data.profile && result.data.profile.nickName),
          value: getLsData('Avataarurl') ? getLsData('Avataarurl') : (result.data.profile && result.data.profile.avtaar),
          profilePic: getLsData('Avataarurl') ? getLsData('Avataarurl') : (result.data.profile && result.data.profile.avtaar),
          isLoading: false
        });
      }
    });
  }

  handleChange = (event) => {
    this.setState({
      value: event.target.value,
    });
    setLsData("Avataarurl",event.target.value)
  };

  handleChangeImage = (event) => {
    console.log("handleChangeImage", event);
    this.setState({
      value: event.target.value,
    });
  };

  handleChangeName(event) {
    // console.log(event)
    this.setState({
      name: event.target.value,
    });
    setLsData("UserName",event.target.value)
  }

  getAvatarList() {
    let that = this;
    let cloudname = getLsData('cloundName')
    if(navigator.onLine){
    let params = {
      communityId: that.props.communityuid,
      isactive: true,
    };
    OffileDb.getData("avatarlist").then(function (result) {
      console.log("avatarlist result>>",result)
      if (result && !result.error) {
        result.data.map((picItem) => {
          if(picItem.id == 289 && that.state.profilePic){
            picItem.urlOfImage = that.state.profilePic;
          }
        })
        that.setState({
          avatarList: result.data,
          isLoading: false
      });
      }else{
        ApiServices.getAvatarByCommunityId(params,'slowinternet').then((res) => {
          try{
            that.setState({ isLoading: false });
            console.log("getAvatarList getUserProfile>>", res);
            var tempAvtar = res.data.data;
            tempAvtar.push({
              communityId: that.props.communityuid,
              id: 289,
              nameOfAvatar: "image",
              urlOfImage: that.state.profilePic || `https://res.cloudinary.com/${cloudname}/image/upload/v1624954050/survey/zhabopkezctrkxqu1guw.jpg`,
            })
            console.log("tempAvtar", tempAvtar);
            that.setState({
              avatarList: tempAvtar
            });
            OffileDb.setData("avatarlist", tempAvtar)
          }catch(err){
            console.log("err::", err)
            var errorObj = {
              component: 'UserProfile',
              method: 'getAvatarList',
              error: err
            }
            logError(errorObj);
          }
        });
      }
    });
  }else{
    that.loadOfflineAvatarlist();
  }
  }

  loadOfflineAvatarlist() {
    var that = this;
    OffileDb.getData("avatarlist").then(function (result) {
      console.log("avatarlist result>>",result)
      if (result && !result.error) {
        that.setState({
          avatarList: result.data,
          isLoading: false
      });
      }
    });
  }

  updateUrl(url, type) {
    var that = this;
    console.log("url, type", url, type);
    that.state.avatarList.filter(function (avatar) {
      if (avatar.nameOfAvatar == 'image') {
        avatar.urlOfImage = url;
      }
    })
   
    that.setState({
      value: url,
      profilePic: url
    })
    setLsData("Avataarurl", url);
  }

  calcultePercentage() {
    setTimeout(() => {
      var len = document.getElementsByClassName("userProfileCard").length
      var form = document.getElementById('profileform')
      var str = serialize(form);
      var obj = serialize(form, { hash: true });
      var counterlen = Object.keys(obj).length
      var avg = 100 / len;
      var per = avg * counterlen;
      console.log(len, form, obj, counterlen, avg, per)
      // if (per >= 100) {
      //   setLsData('regiscomplete', "true")
      // }
      // else {
      //   setLsData('regiscomplete', "false")
      // }
      this.setState({
        compleperc: per
      })
    }, 1000);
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
    //     ApiServices.getUserProfile(param).then((res) => {
    //       if (res.status == 200) {
    //         console.log(res.data.data.profile.isProfileComplete)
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

  renderQuestion(element, selectValue) {
    const { templateID } = this.props;
    slidercounter++;
    return (
      <Card key={slidercounter} className="mb-20px userProfileCard">
        <Grid
          container
          spacing={3}
          className="gridcontainer chatuserlistdiv"
        >
          <Grid item xs={12} className="border-bottom-grey">
            <p className={templateID == 1 ? "zero chatusername" : "zero color-green chatusername"}>
              {element.title}
              {element.isMandatory && <sup className="text-red">*</sup>}
              </p>          
          </Grid>
          <Grid item xs={12} className="p-0">
            <div className="userprofilefieldset">
              <FormControl component="fieldset">
                <FormGroup>
                  <UserProfileQuestionnaire element={element} selectValue={selectValue} updatebottomsheet={this.updatebottomsheet} nearmeflag={false} nearmeDet={this.handlechange} nearmeFacilityDet={this.handleRegionChange} hospitalarr={this.state.getHospitalname} regionarr={this.state.getRegionName} onChangescheck={this.onChangescheck} ></UserProfileQuestionnaire>
                </FormGroup>
              </FormControl>
            </div>
          </Grid>
        </Grid>
      </Card>
    );
  }




  render() {
    const { t } = this.props;
    const { templateID } = this.props;
    if (!this.state.isLoading) {
      var regiIno = this.getRegistrationInfo()
    }
    var prevloc=this.props.location.state?this.props.location.state.prevPage:"settings"
    console.log("prev",prevloc)
    return (
      <div className="gk-page getknowledgeable_page userprofile_page">

        {/* {
          templateID == 1 && (
            <div className="backgroundivholder">
              <div className="bgdiv1">
                <div className="welcometopcurve">
                  <svg data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
                    <path d="M600,112.77C268.63,112.77,0,65.52,0,7.23V120H1200V7.23C1200,65.52,931.37,112.77,600,112.77Z" class="shape-fill"></path>
                  </svg>
                </div>
              </div>
              <div className="bgdiv2"></div>
            </div>
          )
        } */}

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

        <div className="gridcontainer" style={{ color: getLsData('componentbgcolor') }}>
          <Grid container spacing={3} className="gridcontainer">
            <Grid item xs={12} className="gkdivcontent zero">
              {/* <div className="text-center userProfileHeading"> {t('User Profile')} </div> */}
              {getLsData("healthworkerflag") && prevloc!="patientprofile" ? (
                <form
                id="chat-profile"
              >
                <Grid container spacing={3} className="gridcontainer">
                <Grid item xs={12} className="profileformholder">
                  <TextField
                    id="standard-helperText"
                    label={t("Username")}
                    value={getLsData("loggedinuser")}
                    disabled={true}
                  />
                </Grid>
                <Grid item xs={12} className="profileformholder password-wrap">
                  <TextField
                    id="standard-helperText"
                    label={t("Password")}
                    type={"text"}
                    value={getLsData("loggedinpass")}
                    disabled={true}
                  >
                  </TextField>
                </Grid>
              </Grid>
              </form>
              ):(
                <div className="forumlistdivholder userprofileholder">
                {
                 this.state && this.state.userDetails && this.state.userDetails.length == 0 ? navigator.onLine == false ? (
                  <div className="no-internet" onClick={this.syncOnlineData}>
                  <div className="offline-icon"><WifiOffIcon /></div>
                  <div className="offline-desc">{t("You are in offline mode")}</div>
                </div>
                ) : (                               
                //  <strong><p>{t('No Data Found')}</p></strong>
                ('')
                ) : (
                  <>
                  <Card className="mb-20px userChatProfileCard">
                      <Grid item xs={12} className="profileformholder">
                        <TextField
                          id="standard-helperText"
                          label={t('Enter Nick Name')}
                          value={this.state.name}
                          inputRef={(input) => this.nickNameInput = input}
                          onChange={this.handleChangeName}
                        />
                      </Grid>
                      <Grid item xs={12} className="profileformholder">

                        <FormControl component="fieldset">
                          <FormLabel component="legend">{t('Select Avatar')}</FormLabel>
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
                                  { imgObj.nameOfAvatar != 'image' ? 
                                    (<FormControlLabel
                                      value={imgObj.urlOfImage}
                                      control={<Radio />}
                                      label=""
                                    />) : ''
                                  }
                                  <div className="avatar-img avatar-img-wrap">
                                    <img className="avatar-img" src={imgObj.urlOfImage ? imgObj.urlOfImage : this.state.cameraicon} />
                                    {imgObj.nameOfAvatar == 'image' ? <EvidenceCapture updateUrl={this.updateUrl} /> : ''}
                                  </div>

                                </p>
                              );
                            })}
                          </RadioGroup>
                        </FormControl>
                      </Grid>
                  </Card>
                  <form id="profileform" onSubmit={this.handleSubmit}>
                    {regiIno}
                    <div className="text-center reportsubmitbtn-divholder" >
                      <Button
                        type="submit"
                        variant="contained"
                        color="primary"
                        disableElevation
                        className="userProfilesubmitbtn"
                        style={{ backgroundColor: getLsData('componentbgcolor') }}
                      >
                        {t('Submit')}
                      </Button>
                    </div>
                  </form>
                  </>

                )}
              </div>
              )}
              
            </Grid>
          </Grid>
        </div>

        <Grid container spacing={2}>
            <Grid item xs={12} className="row d-flex justify-content-center mb-3">
              <p class="footertext">ⓒ 2022 POP TB Indonesia. All Rights Reserved</p>
            </Grid>
        </Grid>

      </div>
    );
  }
}


const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    templateID: getLsData('templateID') != null ? getLsData('templateID') : storeState.templateID,
    communityuid: storeState.communityId,
    langId: storeState.langId,
    selectedComponentObj: storeState.componentObj,
  };
};

const transUserProfile = withTranslation()(UserProfile);
const themeUserProfile = withTheme(transUserProfile);
const routeUserProfile = withRouter(themeUserProfile);
export default connect(mapStateToProps, {})(routeUserProfile);