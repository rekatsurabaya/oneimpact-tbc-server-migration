import React, { Component } from "react";
import { withTranslation} from "react-i18next";
import * as _ from "lodash";
import swal from "sweetalert";
import serialize from "form-serialize";
import moment from "moment";
import { connect } from "react-redux";
import CircularProgress from "@material-ui/core/CircularProgress";
import {withRouter} from "react-router-dom";
import {withTheme} from "@material-ui/core/styles";
import Button from "@material-ui/core/Button";
import Loader from "../loaders/loader";
import Questionnaire from "./Questionnaire";
import EvidenceCapture from "./EvidenceCapture";
import ApiServices from "../../api/api";
import OffileDb from "../../config/pouchDB";


import { db, storageRef } from "../../service/firebase";
import {setLsData, getLsData, removeLsData}  from "../../service/lsencryption";

import { gaLogEvent, gaLogScreen } from "../../helpers/analytics";
import { logError } from "../../helpers/auth";
import imgUrl from "../../assets/images/imageUrl";
import { Grid } from "@material-ui/core";
class ServiceForm extends Component {
  constructor(props) {
    super(props);

    this.state = {
      isLoading: false,
      mediaLoading: false,
      serviceDetails: [],
      lat: "",
      lng: "",
      Id: "",
      imageURLs: [],
      audioURLs: [],
      videoURLs: [],
      questions: [],
      getHospitalname: [],
      getRegionName: [],
      hospitalId: 0,
      regionvalue: null,
      hospitalname: "",
      hospitaladdress: "",
      offlineDate: "",
      inlineForm: false,
      isregionques: false,
      isfacilityques: false,
      submitbtnloading: false,
    };
    this.handleSubmit = this.handleSubmit.bind(this);
    this.updateUrl = this.updateUrl.bind(this);
    this.handlechange = this.handlechange.bind(this);
    this.handleRegionChange = this.handleRegionChange.bind(this);
    this.enableLoader = this.enableLoader.bind(this);
    this.updatebottomsheet = this.updatebottomsheet.bind(this);
  }

  componentDidMount() {
    let { userObj, location, fbuserObj, communityuid } = { ...this.props };
    var self = this;
    self.getFacilityList();
    self.getRegionList();
    gaLogEvent("Services Questionnaire ", "", "");
    gaLogScreen("ServiceForm");
    OffileDb.setDatabase();
    /**START GET LATITUBE & LONGITUDE */
    var options = {
      enableHighAccuracy: true,
      timeout: 5000,
      maximumAge: 0,
    };

    navigator.geolocation.getCurrentPosition(
      function (position) {
        self.setState({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          zoom: 13,
        });
      },
      null,
      options
    );

    if (window.cordova) {
      document.addEventListener(
        "deviceready",
        function () {
          document.addEventListener(
            "resume",
            function () {
              console.log("resume");
              setTimeout(function () {
                self.setState({ submitbtnloading: false });
              }, 4000);
            },
            false
          );
        },
        false
      );
    }
    /**END GET LATITUBE & LONGITUDE */

    console.log(this.props);
    if (this.props.inlineForm) {
      this.setState({ inlineForm: true });
      this.getQuestionsByServiceId(this.props.serviceObj);
    } else {
      if (!this.props.location.state) {
        this.props.history.goBack();
      } else {
        this.getQuestionsByServiceId(this.props.location.state);
      }
    }
    // decrease belliocn count for servicenotification
    let userId = getLsData('obj').userId;
    let alertroom = `${communityuid}/mobilealert/${userId}/`;
      setTimeout(function(){
        try{
          db.ref(alertroom).once("value", (snapshot) => {
            snapshot.forEach((snap) => {
              try{
                let tempObj = snap.val();
                console.log("snap::", tempObj);
                if(tempObj.read == 0){
                  if(tempObj && tempObj.chatType == "Service"){
                    if(tempObj.additionalInfo && tempObj.additionalInfo.id == location.state.id){
                      tempObj.read = 1;
                      db.ref(alertroom + tempObj.msgid).update(tempObj);
                    }
                  }
                }
              }catch(err){
                console.log("error", err);
              }
            });
          })
        }catch(err){
          console.log("err::", err);
          var errorObj = {
            component: 'ServiceForm',
            method: 'componentDidMount',
            error: err
          }
          logError(errorObj);
        }
      },500)
  }

  onResume() {
    // Handle the resume event
    this.setState({ submitbtnloading: false });
  }

  getQuestionsByServiceId(obj) {
    console.log(obj);
    this.loadOfflineData(obj);
  }

  getQuestionsByServiceApidata(obj) {
    let tempquestions = [];
    if (navigator.onLine) {
      this.setState({ isLoading: true });
      var localid = "serviceDetails" + obj.id;
      var param = {
        communityId: obj.communityId,
        languageId: this.props.langId,
        serviceId: obj.id,
      };
      ApiServices.getQuestionsByServiceId(param).then((res) => {
        try {
          console.log(res.data);
          if (res && res.data && res.data.data && res.data.data.length > 0) {
            this.setState({
              serviceDetails: res.data.data,
              isLoading: false,
            });
            OffileDb.setData(localid, res.data.data);
            this.state.serviceDetails.map((sObj) => {
              sObj.questionnaire.map((Obj) => {
                tempquestions.push(Obj)
              });
            });
            this.setState({
              questions: tempquestions
            })
            console.log(tempquestions, this.state.questions,this.state.isfacilityques,this.state.isregionques)
            let nearmetypeques = this.state.questions.filter(o => o.type === "nearme")
            if(nearmetypeques[0] && nearmetypeques[0].type == "nearme"){
              this.setState({
                isfacilityques: true
              })
            }  
            let facilitytypeques = this.state.questions.filter(o => o.type === "facility")
            if(facilitytypeques[0] && facilitytypeques[0].type == "facility"){
              this.setState({
                isregionques: true
              })
            }  
            console.log(tempquestions,this.state.questions,nearmetypeques,facilitytypeques,this.state.isfacilityques,this.state.isregionques)
            if(this.state.isfacilityques){
              this.getFacilityList();
            }
            if(this.state.isregionques){
              this.getRegionList();
            }
          } else {
            this.setState({
              isLoading: false,
            });
          }
        } catch (err) {
          console.log("err::", err);
          var errorObj = {
            component: 'ServiceForm',
            method: 'getQuestionsByServiceApidata',
            error: err
          }
          logError(errorObj);
        }
      });
    }
  }

  loadOfflineData(obj) {
    var that = this;
    const { t } = this.props;
    var id = "serviceDetails" + obj.id;
    var formID = "serviceForm-" + obj.id;
    OffileDb.getData(id).then(function (result) {
      if (result.status && result.status == 404) {
        if (!navigator.onLine) {
          that.updatebottomsheet(false);
          swal({
            text: t("Offline data is not available"),
            icon: "success",
            button: t("Ok"),
          }).then((val) => {
            that.updatebottomsheet(true);
            that.props.history.push("/layout/services");
          });
        } else {
          that.getQuestionsByServiceApidata(obj);
        }
      } else {
        that.setState({
          serviceDetails: result.data,
          isLoading: false,
        });
        //that.loadOfflineServiceForm(obj)
      }
    });
  }

  handleSubmit(event) {
    event.preventDefault();
    var self = this;

    const { t } = self.props;
    let { lat, lng } = self.state;
    let serviceDetails = _.cloneDeep(self.state.serviceDetails);
    let { communityuid, langId } = self.props;
    const form = event.target;
    var str = serialize(form);
    var formObj = serialize(form, { hash: true });
    console.log("formobj::", formObj, self.state);

    let questionnaireArr = [];

    var questionarr = [];
    serviceDetails.forEach((obj) => {
      questionarr = [...questionarr, ...obj.questionnaire];
    });
    questionarr.forEach((qobj, idx, qarr) => {
      var id = qobj.id;
      var value = formObj[id] != undefined ? formObj[id] : "";
      qobj.response = {
        value: Array.isArray(value) ? value : [value],
      };
      console.log("qarr && idx && (idx === qarr.length - 1)", idx, qarr)
      if (qarr && (idx === qarr.length - 1)) {
        qobj.responseExtension = {
          audioURLs: self.state.audioURLs,
          comments: "",
          imageURLs: self.state.imageURLs,
          reviews: "",
          summary: "",
          videoURLs: self.state.videoURLs,
        };
      }
      if (qobj && qobj.dependentQuestionsList && qobj.dependentQuestionsList.length > 0) {
        self.checkDependentResponsed(qobj, formObj);
      }
      questionnaireArr.push(qobj);
    });
    var now = new Date();
    let adminobj = getLsData('adminobj') ? getLsData('adminobj') : {}
    let healthWorkerFlag = getLsData('healthworkerflag') ? getLsData('healthworkerflag') : false
    let patientobjuserid = getLsData("patientobj") ? 
     getLsData("patientobj") && getLsData("patientobj").id : null
    let obj = getLsData('obj') ? getLsData('obj') : null
    let params = {
      healthWorkerId: healthWorkerFlag ? adminobj.userId : null,
      healthWorkerUsername: healthWorkerFlag ? adminobj.userName : null,
      nearmeDetails: {
        ...adminobj.nearmeDetails,
      },
      nearmeCaseIdDetails: {
        id: getLsData("hospitalid") ? getLsData("hospitalid") : 0,
        name: getLsData("hospitalname") ? getLsData("hospitalname") : '',
        latitude: self.state.lat,
        longitude: self.state.lng,
        nearmeConfiguration: "Imonitor",
        address: getLsData("hospitaladdress") ? getLsData("hospitaladdress") : '',
      },
      caseStatus: {
        id: "1",
        status: "Open",
      },
      communicationDetails: {
        fcmId: getLsData("fcmToken"),
        channel: 'WebApp',
      },
      communityId: communityuid,
      languageId: parseInt(langId),
      questionResponse: questionnaireArr,
      serviceId: serviceDetails[0].serviceId,
      offlineDate:
        self.state.offlineDate != "" && self.state.offlineDate
          ? self.state.offlineDate
          : moment(now).format("YYYY-MM-DD HH:mm:ss"),
      userDetails: {
        location: {
          coordinates: [lat, lng],
        },
        serialNumber: getLsData("deviceuuid"),
      },
      userId: healthWorkerFlag ? patientobjuserid : obj.userId,
    };

    console.log("params::", params);

    if (navigator.onLine) {
      if (Object.keys(formObj) && Object.keys(formObj).length != 0) {
        if (
          self.checkValidation(params) &&
          params.nearmeCaseIdDetails.name != undefined
        ) {
          self.refs.submitbtn.setAttribute("disabled", "disabled");
          self.submitApiData(params);
        } else {
          self.updatebottomsheet(false);
          swal({
            text: t("Please fill all mandatory questions"),
            icon: "warning",
            button: t("Ok"),
          }).then((val) => {
            self.updatebottomsheet(true);
            console.log(val);
          });
        }
      } else {
        self.updatebottomsheet(false);
        swal({
          text: t("Please select an option for reporting an issue"),
          icon: "warning",
          button: t("Ok"),
        }).then((val) => {
          self.updatebottomsheet(true);
          console.log(val);
        });
      }
    } else {
      self.refs.submitbtn.setAttribute("disabled", "disabled");
      self.saveOfflineServiceForm(params);
    }
  }

  checkDependentResponsed(questionobj, obj) {
    if (questionobj.dependentQuestionsList) {
      questionobj.dependentQuestionResponse = this.getDependentResponse(
        questionobj.dependentQuestionsList,
        obj
      );
      if (questionobj.dependentQuestionsList) {
        questionobj.dependentQuestionsList.forEach((q) => {
          this.checkDependentResponsed(q, obj);
        });
      }
    }
  }

  getDependentResponse(depenArr, formObj) {
    var arr = [];
    depenArr.forEach((obj) => {
      var id = obj.id;
      if (formObj[id] != undefined) {
        obj.response = {
          value: Array.isArray(formObj[id]) ? formObj[id] : [formObj[id]],
        };
        arr.push(obj);
      }
    });
    return arr;
  }

  checkValidation(params) {
    var flag = true;
    if (params && params.questionResponse && params.questionResponse.length > 0) {
      var questionResponse = params.questionResponse;
      for (var i = 0; i < questionResponse.length; i++) {
        if (
          questionResponse[i].isMandatory &&
          questionResponse[i].response.value[0] == ""
        ) {
          flag = false;
          break;
        } else if (!this.checkDependentValidation(questionResponse[i])) {
          flag = false;
          break;
        }
      }
    } else {
      flag = false;
    }
    return flag;
  }

  checkDependentValidation(qobj) {
    var flag = true;
    var val = qobj.response.value[0];
    if (qobj && qobj.dependentQuestionsList && qobj.dependentQuestionsList.length > 0) {
      let fobj = qobj.dependentQuestionsList.filter((o) =>
        o.selectedOption.includes(val)
      );
      if (
        fobj && 
        fobj.length > 0 &&
        fobj[0].isMandatory &&
        qobj.dependentQuestionResponse &&
        qobj.dependentQuestionResponse.length == 0
      ) {
        flag = false;
      } else {
        var questionResponse = qobj.dependentQuestionResponse;
        for (var i = 0; i < questionResponse.length; i++) {
          if (
            questionResponse[i] &&
            questionResponse[i].response.value[0] == ""
          ) {
            flag = false;
            break;
          } else if (!this.checkDependentValidation(questionResponse[i])) {
            flag = false;
            break;
          }
        }
      }
    }
    return flag;
  }

  increaseCaseCount(languageid, mycaseid, mycasetitle) {
    let { communityuid } = { ...this.props };
    let channel = `${communityuid}/case/`;
    let currentCoordinates = {
      lat: 0,
      lng: 0
    }
     if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(function (position) {
        console.log("position:", position);
        currentCoordinates.lat = position.coords.latitude;
        currentCoordinates.lng = position.coords.longitude;
        console.log("currentCoordinates::", currentCoordinates);
        let data = {
          timestamp: Date.now(),
          communityid: communityuid,
          userid: getLsData("obj").userId,
          elType: 'case',
          caseid: mycaseid,
          languageid: languageid,
          casetitle: mycasetitle,
          location: currentCoordinates
        };
    
        db.ref(channel).push(data);
      })
    }else{
      let data = {
        timestamp: Date.now(),
        communityid: communityuid,
        userid: getLsData("obj").userId,
        elType: 'case',
        caseid: mycaseid
      };
  
      db.ref(channel).push(data);
    }

    
  }

  enableLoader(status) {
    var self = this;
    console.log("status", status);
    if (status) {
      self.setState({ submitbtnloading: true });
    } else {
      self.setState({ submitbtnloading: false });
    }
  }

  sendWhatsppMessage(phone, message){
    
    console.log('sendWhatsppMessage1', getLsData('userphonenum'));
    
    var parms = {
      to: phone,
      message: message
    }
    console.log('sendWhatsppMessage2', parms);
    ApiServices.sendWhatsAppMessage(parms).then((res) => {
      console.log("sendWhatsAppMessage res", res)
    });
  }

  submitApiData(params) {
    var self = this;
    self.setState({ submitbtnloading: true });
    const { t } = this.props;
    const { tablist } = this.props;
    //var id = "serviceForm-" + params.serviceId
    ApiServices.addCaseForService(params).then((res) => {
      try {
        self.setState({ submitbtnloading: false });
        if (res.data.status == 200) {
          // additional call for realtime dashboard notification
          let caseid = res.data?.suggested_replies[0];
          let casetitle = params?.questionResponse[0]?.title;
          console.log("params caseid", params, caseid);
          this.increaseCaseCount(params.languageId, caseid, casetitle);
          self.updatebottomsheet(false);
          //OffileDb.removeData(id)
          let healthWorkerFlag = getLsData('healthworkerflag') ? getLsData('healthworkerflag') : false
          if(healthWorkerFlag) {
            swal({
              text: t(
                "We are sorry that you are facing a TB challenge Our team will do our best to respond to the challenge you reported We will be in touch shortly"
              ),
              icon: "success",
              buttons: {
                cancel: {
                  text: t("Report another issue"),
                  value: false,
                  visible: true,
                  className: "",
                  closeModal: true,
                },
                confirm: {
                  text: t("OK"),
                  value: true,
                  visible: true,
                  className: "",
                  closeModal: true,
                },
              },
            }).then((val) => {
              // if (self.state.inlineForm) {
              //   if (tablist.length == 1) {
              //     self.props.history.push("/layout");
              //   } else {
              //     self.props.handleChangeIndex(1);
              //   }
              // } else {
              //   self.props.history.push("/layout/services");
              // }
              removeLsData('hospitalname');
              removeLsData('hospitalid');
              removeLsData('hospitaladdress');
              self.updatebottomsheet(true)
              if(self.props.onDismiss){
                self.props.onDismiss()
              }         
              if(val) {
                self.props.history.push("/layout");
              } else {
                self.props.history.push("/layout/patientmenuscreen");
              }
            });
          } else {
            
            this.sendWhatsppMessage(getLsData('userphonenum'), "Dear user, Your challenge has been successfully reported. Your case ID: " + caseid + " To check kindly login: https://laportbc.com/app");
            // this.sendWhatsppMessage(getLsData('userphonenum'), "Dear user, Your challenge has been successfully reported. To check kindly login: https://laportbc.com/app");
            this.sendWhatsppMessage('+917738575140', "Dear admin, there has been new challenge raised on the LaporTBC website. User ID: " + getLsData("obj").userId + " Case ID: " + caseid + " To monitor and respond kindly login: (https://laportbc.com/laportbdashboardv2/login)");
            // this.sendWhatsppMessage('+917738575140', "Dear admin, there has been new challenge raised on the LaporTBC website. To monitor and respond kindly login: (https://laportbc.com/laportbdashboardv2/login)");
            
            swal({
              text: t(
                "We are sorry that you are facing a TB challenge Our team will do our best to respond to the challenge you reported We will be in touch shortly"
              ),
              icon: "success",
              button: t("Ok"),
            }).then((val) => {
              removeLsData('hospitalname');
              removeLsData('hospitalid');
              removeLsData('hospitaladdress');
              self.updatebottomsheet(true)
              if(self.props.onDismiss){
                self.props.onDismiss()
              }         
              if (self.state.inlineForm) {
                if (tablist && tablist.length == 1) {
                  self.props.history.push("/layout");
                } else {
                  self.props.handleChangeIndex(1);
                }
              } else {
                self.props.history.push("/layout/services");
              }
            });
          }
        }
      } catch (err) {
        console.log("err::", err);
        var errorObj = {
          component: 'ServiceForm',
          method: 'submitApiData',
          error: err
        }
        logError(errorObj);
        self.setState({ submitbtnloading: false });
      }
    });
  }

  saveOfflineServiceForm(params) {
    var self = this;
    const { t } = this.props;
    self.updatebottomsheet(false);
    swal({
      title: t("Unstable Internet Connection"),
      text: t("Issue reported successfully in offline mode"),
      icon: "success",
      button: t("Ok"),
    }).then((val) => {
      self.updatebottomsheet(true);
      self.saveOfflineReportList(params);
      //var id = "serviceForm-" + params.serviceId
      //OffileDb.setData(id, params)
      //self.props.history.push("/layout/services");
    });
  }

  saveOfflineReportList(params) {
    var self = this;
    const { tablist } = self.props;
    params.serviceName = self.state.inlineForm
      ? self.props.serviceObj.name
      : self.props.location.state.name;
    OffileDb.getData("serviceOfflineReportList").then(function (result) {
      if (!result.status && result.status != 404) {
        result.data.push(params);
        var updatedata = result.data;
        OffileDb.setData("serviceOfflineReportList", updatedata);
        //self.props.history.push("/layout/services");
      } else {
        OffileDb.setData("serviceOfflineReportList", [params]);
        //self.props.history.push("/layout/services");
      }
      if (self.state.inlineForm) {
        if (tablist && tablist.length == 1) {
          self.props.history.push("/layout");
        } else {
          self.props.handleChangeIndex(1);
        }
      } else {
        self.props.history.push("/layout/services");
      }
    });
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
              isLoading: false
            });
          }
        } catch (err) {
          console.log("err::", err);
          var errorObj = {
            component: 'ServiceForm',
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
                  isLoading: false
                });
                console.log("state>>>", self.state);
              }
            } catch (err) {
              console.log("err::", err);
              var errorObj = {
                component: 'ServiceForm',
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

  // loadOfflineServiceForm(obj) {
  //   var that = this;
  //   const { t } = this.props;
  //   var formID = "serviceForm-" + obj.id;
  //   var serviceDetails = this.state.serviceDetails;
  //   OffileDb.getData(formID).then(function (formData) {
  //     if (!formData.status && formData.status != 404) {
  //       var questionArr = formData.data.questionResponse
  //       serviceDetails.questionnaire = questionArr
  //       that.setState({
  //         offlineDate: formData.data.offlineDate,
  //         serviceDetails: serviceDetails,
  //         isLoading: false,
  //       });
  //       swal({
  //         text: t("Offline data synced successfully."),
  //         icon: "success",
  //         button: "Ok",
  //       }).then((val) => {
  //         console.log(val)
  //       });
  //     }
  //   })
  // }

  // getDependentResponse(depenArr, parantid, formObj) {
  //   var arr = []
  //   depenArr.forEach(obj => {
  //     var id = 'dependant-' + parantid + '-' + obj.id
  //     if (formObj[id] != undefined) {
  //       obj.response = {
  //         value: Array.isArray(formObj[id]) ? formObj[id] : [formObj[id]],
  //       };
  //       arr.push(obj)
  //     }
  //   })
  //   return arr;
  // }

  updateUrl(url, type) {
    if (type == "image") {
      var arr = this.state.imageURLs;
      arr.push(url);
      this.setState({ imageURLs: arr });
    } else if (type == "video") {
      var arr = this.state.videoURLs;
      arr.push(url);
      this.setState({ videoURLs: arr });
    } else if (type == "audio") {
      var arr = this.state.audioURLs;
      arr.push(url);
      this.setState({ audioURLs: arr });
    } else if (type == "loader") {
      this.setState({ mediaLoading: url });
    }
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
      var errorObj = {
        component: 'ServiceForm',
        method: 'handlechange',
        error: err
      }
      logError(errorObj);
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
      var errorObj = {
        component: 'ServiceForm',
        method: 'handleRegionChange',
        error: err
      }
      logError(errorObj);
    }
  }

  updatebottomsheet(i) {
    if (this.props.updatebottomsheet) {
      this.props.updatebottomsheet(i);
    }
  }

  render() {
    const { location } = { ...this.props };
    const { t } = this.props;
    const { templateID } = this.props;
    var compcolor = getLsData('componentbgcolor')
    let colorStyles = templateID == 2 ? { background: compcolor } : {};
    // console.log(this.props.inlineForm)
    if (!location.state) {
      //this.props.history.push("/layout/getknowyourrightsdetail");
    }
    return (
      <div className="gk-page getknowledge-page getknowledgeable_page laporserviceformpage">
        {templateID == 1 && !this.props.inlineForm && (
          <div className="backgroundivholder">
            <div className="bgdiv1">
              <div className="welcometopcurve">
                <svg
                  data-name="Layer 1"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 1200 120"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M600,112.77C268.63,112.77,0,65.52,0,7.23V120H1200V7.23C1200,65.52,931.37,112.77,600,112.77Z"
                    class="shape-fill"
                  ></path>
                </svg>
              </div>
            </div>
            <div className="bgdiv2"></div>
          </div>
        )}

        {/* <div class = "repostListContainer .MuiFormControl-root">
      <FormControl>
       
        <Select
          labelId="demo-simple-select-label"
          id="demo-simple-select"
          value={this.state.getHospitalname}
          onChange={this.handlechange}
        >
          <MenuItem value={'Please select Facility'}>{t('Please select Facility')}</MenuItem>
          {
            this.state.getHospitalname && this.state.getHospitalname.length > 0 && this.state.getHospitalname.map( obj => {
              return  <MenuItem value={obj.latitude + ',,' + obj.longitude + ',,' + obj.name + ',,' + obj.id + ',,' + obj.country + ',,' + obj.state + ',,' + obj.district} >{t(obj.name)}</MenuItem>
            })
          }
        
        </Select>
      </FormControl>  
    </div> */}

        {/* <div class="container">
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
        </Grid> */}

        <div className="gridcontainer">
          <form
            id={templateID == 1 ? "surveyform" : ""}
            className="serviceform"
            onSubmit={this.handleSubmit}
          >
            <div
              className={
                templateID == 2
                  ? "forumlistdivholder reportlistformdivholder"
                  : "forumlistdivholder getinvo_inner_questiondiv"
              }
            >
              {this.state.isLoading ? (
                <Loader isLoading={this.state.isLoading} />
              ) : this.state && this.state.serviceDetails && this.state.serviceDetails.length == 0 ? (
                // <p>{t('No Data Found')}</p>
                <Loader isLoading={true} />
              ) : (
                this.state.serviceDetails.map((sObj) => {
                  return sObj.questionnaire.map((Obj) => {
                    return (
                      <Questionnaire
                        question={Obj}
                        dependflag={false}
                        updatebottomsheet={this.updatebottomsheet}
                        nearmeflag={false}
                        nearmeDet={this.handlechange}
                        nearmeFacilityDet={this.handleRegionChange}
                        hospitalarr={this.state.getHospitalname}
                        regionarr={this.state.getRegionName}
                        updateUrl={this.updateUrl}
                      />
                    );
                  });
                })
              )}
            </div>
            {this.state && this.state.serviceDetails && this.state.serviceDetails.length > 0 && (
              <>
                <div className="text-center servicereportsubmitbtn-divholder">
                  {this.state.submitbtnloading ? (
                    <CircularProgress />
                  ) : (
                    <>
                     {/* {
                      templateID != 1 && (
                        <div className="reportform-actionbtndiv">
                          <EvidenceCapture loadingstatus={this.enableLoader} updatebottomsheet={this.updatebottomsheet} updateUrl={this.updateUrl} id={this.props.serviceObj?this.props.serviceObj.id:this.props.location.state.id} ></EvidenceCapture>
                        </div>
                      )}
                    {templateID == 1 && <EvidenceCapture loadingstatus={this.enableLoader} updatebottomsheet={this.updatebottomsheet} updateUrl={this.updateUrl} id={this.props.serviceObj?this.props.serviceObj.id:this.props.location.state.id} ></EvidenceCapture>} */}
                    <Button
                      type="submit"
                      variant="contained"
                      style={{ background: compcolor }}
                      color="primary"
                      disableElevation
                      className="reportsubmitbtn"
                      ref="submitbtn"
                    >
                      {t('Submit')}
                    </Button>
                    </>
                  )}
                </div>
              </>
            )}
          </form>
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
// export default withRouter(ServiceForm);

const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    templateID: getLsData('templateID') != null ? getLsData('templateID') : storeState.templateID,
    communityuid: storeState.communityId,
    langId: storeState.langId,
    selectedComponentObj: storeState.componentObj,
    componentbgcolor: storeState.componentbgcolor,
  };
};

const transServiceForm = withTranslation()(ServiceForm);
const ThemeServiceForm = withTheme(transServiceForm);
// const FinalServiceForm = withStyles(ThemeServiceForm);
const routeServiceForm = withRouter(ThemeServiceForm);
export default connect(mapStateToProps, {})(routeServiceForm);
