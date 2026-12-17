import React, { Component } from "react";
import { withTranslation} from "react-i18next";
import moment from "moment";
import * as _ from "lodash";
import swal from "sweetalert";
import serialize from "form-serialize";
import { connect } from "react-redux";
import {withRouter} from "react-router-dom";
import {
  withTheme
} from "@material-ui/core/styles";
import Button from "@material-ui/core/Button";
import Loader from "../loaders/loader";
import Questionnaire from "./Questionnaire";
import EvidenceCapture from "./EvidenceCapture";
import ApiServices from "../../api/api";
import OffileDb from "../../config/pouchDB";
import { db } from "../../service/firebase";
import WifiOffIcon from '@material-ui/icons/WifiOff';
import { getLsData, removeLsData } from "../../service/lsencryption";
import { logError } from "../../helpers/auth";

class SurveyForm extends Component {
  constructor(props) {
    super(props);

    this.state = {
      isLoading: false,
      serviceDetails: [],
      sectionDetails: [],
      lat: "",
      lng: "",
      imageURLs: [],
      audioURLs: [],
      videoURLs: [],
      getHospitalname: [],
      getRegionName: [],
      questions: [],
      hospitalId: 0,
      hospitalname: "",
      regionvalue: null,
      hospitaladdress: "",
      offlineDate: "",
      isSectionEnabled: false,
      isregionques: false,
      isfacilityques: false,
      inlineForm: false,
    };
    this.handleSubmit = this.handleSubmit.bind(this);
    this.updateUrl = this.updateUrl.bind(this);
    this.handleRegionChange = this.handleRegionChange.bind(this);
    this.updatebottomsheet = this.updatebottomsheet.bind(this);
    this.handlechange = this.handlechange.bind(this);
    this.syncOnlineData = this.syncOnlineData.bind(this);
  }

  componentDidMount() {
    let { userObj, location, fbuserObj, communityuid } = { ...this.props };
    var self = this;
    self.getFacilityList();
    self.getRegionList();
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
    /**END GET LATITUBE & LONGITUDE */
    console.log(this.props);

    if (this.props.inlineForm) {
      this.setState({ inlineForm: true });
      this.getSectionBySurveyId(this.props.serviceObj);
    } else {
      if (!this.props.location.state) {
        this.props.history.goBack();
      } else {
        this.getSectionBySurveyId(this.props.location.state);
        //this.getQuestionsBySurveyId(this.props.location.state);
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
                   if(tempObj && tempObj.chatType == "Survey"){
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
             component: 'SurveyForm',
             method: 'componentDidMount',
             error: err
           }
           logError(errorObj);
         }
       },500)
  }

  syncOnlineData() {
    this.componentDidMount();
  }

  getSectionBySurveyId(obj) {
    this.setState({ isSectionEnabled: obj.isSectionEnabled });
    if (navigator.onLine) {
      this.getSectionBySurveyIdApi(obj.id);
    } else {
      this.loadOfflineData(obj.id);
    }
  }

  getSectionBySurveyIdApi(id) {
    if (navigator.onLine) {
      var param = {
        communityId: this.props.communityuid,
        languageId: this.props.langId,
        surveyId: id,
      };
      console.log(param);

      ApiServices.getSectionBySurveyId(param).then((res) => {
        try {
          if (res && res.data && res.data.data && res.data.data.length > 0) {
            this.setState({
              sectionDetails: res.data.data,
              isLoading: false,
            });
            this.getQuestionsBySurveyId(res.data.data[0]);
          }
        } catch (err) {
          console.log("err::", err);
          var errorObj = {
            component: 'SurveyForm',
            method: 'getSectionBySurveyIdApi',
            error: err
          }
          logError(errorObj);
        }
      });
    } else {
      this.setState({ isLoading: false });
    }
  }

  mergeQuestion(array) {
    var output = [];

    array.forEach(function (item) {
      var existing = output.filter(function (v, i) {
        return v.sectionId == item.sectionId;
      });
      if (existing && existing.length) {
        var existingIndex = output.indexOf(existing[0]);
        output[existingIndex].questionnaire = output[
          existingIndex
        ].questionnaire.concat(item.questionnaire);
      } else {
        if (typeof item.questionnaire == "string")
          item.questionnaire = [item.questionnaire];
        output.push(item);
      }
    });

    //console.dir(output);
    return output;
  }

  // getSectionBySurveyIdApi(id) {
  //   if (navigator.onLine) {
  //     var param = {
  //       communityId: this.props.communityuid,
  //       languageId: this.props.langId,
  //       surveyId: id,
  //     };
  //     console.log(param)

  //     ApiServices.getSectionBySurveyId(param).then((res) => {
  //       try{
  //         if (res.data.data.length > 0) {
  //           this.setState({
  //             sectionDetails: res.data.data[0],
  //             isLoading: false,
  //           });
  //           this.getQuestionsBySurveyId(res.data.data[0]);
  //         }
  //       }catch(err){
  //         console.log("err::", err)
  //       }
  //     });
  //   }
  // }

  getQuestionsBySurveyId(obj) {
    let that = this;
    let tempquestions = [];
    const { t } = this.props;
    if (navigator.onLine) {
      var localid = "surveyDetails" + obj.surveyId;
      that.setState({ isLoading: true });
      var param = {
        communityId: that.props.communityuid,
        languageId: that.props.langId,
        sectionId: obj.id,
        surveyId: obj.surveyId,
      };
      OffileDb.getData(localid).then(function (result) {
        console.log("getQuestionsBySurveyId result>>>",result)
        if (!result.status && result.status != 404) {
          that.setState({
            serviceDetails: result.data,
            isLoading: false,
          });
          result.data.map((sObj) => {
            sObj.questionnaire.map((Obj) => {
              tempquestions.push(Obj)
            });
          });
          that.setState({
            questions: tempquestions
          })
          console.log(tempquestions,that.state.questions,that.state.isfacilityques,that.state.isregionques)
          let nearmetypeques = that.state.questions.filter(o => o.type === "nearme")
          if(nearmetypeques[0] && nearmetypeques[0].type == "nearme"){
            that.setState({
              isfacilityques: true
            })            
          }  
          let facilitytypeques = that.state.questions.filter(o => o.type === "facility")
          if(facilitytypeques[0] && facilitytypeques[0].type == "facility"){
            that.setState({
              isregionques: true
            })            
          }  
          console.log(tempquestions,that.state.questions,nearmetypeques,facilitytypeques,that.state.isfacilityques,that.state.isregionques)
          if(that.state.isfacilityques){
            that.getFacilityList();
          }
          if(that.state.isregionques){
            that.getRegionList();
          }
        } else {
          that.getSectionBySurveyIdApi(localid);
          that.state.isSectionEnabled ? (setTimeout(() => {
            let multiparams = {
              communityId: that.props.communityuid,
              languageId: that.props.langId,
              surveyId: obj.surveyId,
            }
            ApiServices.getMultipleSectionsBySurveyId(multiparams).then((res) => {
              try {
                if (res && res.data && res.data.data.length > 0) {
                  console.log("getMultipleSectionsBySurveyId", res.data.data);
                  // res.data.data.map((obj) => {
                  //   temparr = [...temparr, ...obj.questionnaire]
                  // })
                  // console.log(temparr)
                  that.setState({
                    serviceDetails: res.data.data,
                    isLoading: false,
                  });
                  OffileDb.setData(localid, res.data.data);
                  that.state.serviceDetails.map((sObj) => {
                    sObj.questionnaire.map((Obj) => {
                    tempquestions.push(Obj)
                  });
                  });
                  console.log(typeof(that.state.serviceDetails),typeof(tempquestions), typeof(that.state.questions))
                  that.setState({
                    questions: tempquestions
                  })
                  console.log(tempquestions, that.state.questions,that.state.isfacilityques,that.state.isregionques)
                  let nearmetypeques = that.state.questions.filter(o => o.type === "nearme")
                  if(nearmetypeques[0] && nearmetypeques[0].type == "nearme"){
                    that.setState({
                      isfacilityques: true
                    })
                  }
                  let facilitytypeques = that.state.questions.filter(o => o.type === "facility")
                  if(facilitytypeques[0] && facilitytypeques[0].type == "facility"){
                    that.setState({
                      isregionques: true
                    })
                  }
                  console.log(tempquestions,that.state.questions,nearmetypeques,facilitytypeques,that.state.isfacilityques,that.state.isregionques)
                  if(that.state.isfacilityques){
                    that.getFacilityList();
                  }
                  if(that.state.isregionques){
                    that.getRegionList();
                  }
                }
              } catch (err) {
                console.log("err::", err);
                var errorObj = {
                  component: 'SurveyForm',
                  method: 'getQuestionsBySurveyId',
                  error: err
                }
                logError(errorObj);
            }
            });
          }, 1000)) : (
            ApiServices.getSurveySectionQuestionsBySectionId(param).then((res) => {
              try {
                if (res && res.data && res.data.data.length > 0) {
                  that.setState({
                  serviceDetails: res.data.data,
                  isLoading: false,
                });
                OffileDb.setData(localid, res.data.data);
                that.state.serviceDetails.map((sObj) => {
                  sObj.questionnaire.map((Obj) => {
                    tempquestions.push(Obj)
                  });
                });
                that.setState({
                  questions: tempquestions
                })
                console.log(tempquestions, that.state.questions,that.state.isfacilityques,that.state.isregionques)
                let nearmetypeques = that.state.questions.filter(o => o.type === "nearme")
                if(nearmetypeques[0] && nearmetypeques[0].type == "nearme"){
                  that.setState({
                    isfacilityques: true
                  })
                }
                let facilitytypeques = that.state.questions.filter(o => o.type === "facility")
                if(facilitytypeques[0] && facilitytypeques[0].type == "facility"){
                  that.setState({
                    isregionques: true
                  })
                }
                console.log(tempquestions,that.state.questions,nearmetypeques,facilitytypeques,that.state.isfacilityques,that.state.isregionques)
                if(that.state.isfacilityques){
                  that.getFacilityList();
                }
                if(that.state.isregionques){
                  that.getRegionList();
                }
                //that.loadOfflineSurveyForm(obj)
              }
              } catch (err) {
                  console.log("err::", err);
                  var errorObj = {
                  component: 'SurveyForm',
                  method: 'getQuestionsBySurveyId',
                  error: err
                }
                logError(errorObj);
            }
            })
          )
        }
      });
    } else {
      that.loadOfflineData(obj.surveyId);
    }
  }

  loadOfflineData(surveyid) {
    var that = this;
    const { t } = this.props;
    var id = "surveyDetails" + surveyid;
    OffileDb.getData(id).then(function (result) {
      if (!result.status && result.status != 404) {
        that.setState({
          serviceDetails: result.data,
          isLoading: false,
        });
        //that.loadOfflineSurveyForm(obj)
      } else {
        that.getSectionBySurveyIdApi(surveyid);
      }
    });
  }

  saveOfflineServiceForm(params) {
    var self = this;
    const { t } = this.props;
    self.updatebottomsheet(false);
    swal({
      title: t("Unstable internet connection"),
      text: t("Issue reported successfully in offline mode"),
      icon: "success",
      button: t("Ok"),
    }).then((val) => {
      self.saveOfflineReportList(params);
      self.updatebottomsheet(true);
      //var id = "surveyForm-" + params.surveyId
      //OffileDb.setData(id, params)
      //self.props.history.push("/layout/survey");
    });
  }

  saveOfflineReportList(params) {
    var self = this;
    const { tablist } = this.props;
    console.log("tab",tablist,this.props,params)
    params.surveyName = self.state.inlineForm
    ? self.props.serviceObj.name
    :this.props.location.state.name;
    OffileDb.getData("surveyOfflineReportList").then(function (result) {
      if (!result.status && result.status != 404) {
        result.data.push(params);
        var updatedata = result.data;
        OffileDb.setData("surveyOfflineReportList", updatedata);
        //self.props.history.push("/layout/survey");
      } else {
        OffileDb.setData("surveyOfflineReportList", [params]);
        //self.props.history.push("/layout/survey");
      }
      if (self.state.inlineForm) {
        if (tablist && tablist.length == 1) {
          self.props.history.push("/layout");
        } else {
          self.props.handleChangeIndex(1);
        }
      } else {
        self.props.history.push("/layout/survey");
      }
    });
  }

  //to get regions list data
  getRegionList() {
    let that = this;
    var param = {
      communityId: that.props.communityuid,
    };
    console.log("regionlistparams>>", param);
    if (navigator.onLine) {
      // OffileDb.getData("RegionList").then(function (result) {
      //   console.log("regionlist result>>",result)
      //   if (!result.status && result.status != 404) {
      //     that.setState({
      //       getRegionName: result.data,
      //     });
      //   // }else{
      //     ApiServices.getRegionListForNearmeByCommunityId(param).then((res) => {
      //       try {
      //         console.log("getRegionListForNearmeByCommunityId", res);
      //         if (res.data && res.data != "null" && res.data.status == 200) {
      //           console.log();
      //           that.setState({
      //             getRegionName: res.data.data,
      //           });
      //           OffileDb.setData("RegionList", res.data.data)
      //         }
      //       } catch (err) {
      //         console.log("err::", err);
      //         var errorObj = {
      //           component: 'SurveyForm',
      //           method: 'getRegionList',
      //           error: err
      //         }
      //         logError(errorObj);
      //       }
      //     });
      //   }
      // });
      ApiServices.getRegionListForNearmeByCommunityId(param).then((res) => {
        try {
          console.log("getRegionListForNearmeByCommunityId", res);
          if (res.data && res.data != "null" && res.data.status == 200) {
            console.log();
            that.setState({
              getRegionName: res.data.data,
            });
            OffileDb.setData("RegionList", res.data.data)
          }
        } catch (err) {
          console.log("err::", err);
          var errorObj = {
            component: 'SurveyForm',
            method: 'getRegionList',
            error: err
          }
          logError(errorObj);
        }
      });
    }else{
      that.loadOfflineRegionList();
    }
  }

  loadOfflineRegionList() {
    var that = this;
    OffileDb.getData("RegionList").then(function (result) {
      console.log("regionlist result>>",result)
      if (!result.status && result.status != 404) {
        that.setState({
          getRegionName: result.data,
        });
      }
    });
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
        component: 'SurveyForm',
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
        component: 'SurveyForm',
        method: 'handleRegionChange',
        error: err
      }
      logError(errorObj);
      console.log(err);
    }
  }

  // loadOfflineSurveyForm(obj) {
  //   var that = this;
  //   const { t } = this.props;
  //   var formID = "surveyForm-" + obj.id;
  //   var serviceDetails = this.state.serviceDetails;
  //   OffileDb.getData(formID).then(function (formData) {
  //     if (!formData.status && formData.status != 404) {
  //       console.log(formData)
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

  handleSubmit(event) {
    event.preventDefault();
    var self = this;
    const { t } = this.props;
    let { lat, lng } = this.state;
    let serviceDetails = _.cloneDeep(this.state.serviceDetails);
    let { communityuid, langId } = this.props;
    const form = event.target;
    var str = serialize(form);
    var formObj = serialize(form, { hash: true });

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
        this.checkDependentResponsed(qobj, formObj);
      }
      questionnaireArr.push(qobj);
    });

    // serviceDetails.forEach(obj => {
    //   questionarr = [...questionarr, ...obj.questionnaire]
    // })

    //console.log(formObj)
    var  userId;
    if(getLsData('patientobj')){
      userId = getLsData('patientobj').id;
    }else{
      userId = getLsData("obj").userId;
    }

    var now = new Date();
    let singleparams = {
      communityId: communityuid,
      languageId: langId,
      questionResponse: questionnaireArr,
      sectionId: serviceDetails[0].sectionId,
      surveyId: serviceDetails[0].surveyId,
      nearmeCaseIdDetails: {
        id: getLsData("hospitalid") ? getLsData("hospitalid") : 0,
        name: getLsData("hospitalname") ? getLsData("hospitalname") : '',
        latitude: self.state.lat,
        longitude: self.state.lng,
        nearmeConfiguration: "Imonitor",
        address: getLsData("hospitaladdress") ? getLsData("hospitaladdress") : '',
      },
      offlineDate:
        this.state.offlineDate != "" && this.state.offlineDate
          ? this.state.offlineDate
          : moment(now).format("YYYY-MM-DD HH:mm:ss"),
      userDetails: {
        location: {
          coordinates: [lat, lng],
        },
        serialNumber: getLsData("deviceuuid"),
      },
      userId: userId,
    };
    let params = [];
    serviceDetails.map((obj,index) => {
      let tempobj = {
        communityId: communityuid,
        languageId: langId,
        questionResponse: obj.questionnaire,
        sectionId: serviceDetails[index].sectionId,
        surveyId: serviceDetails[index].surveyId,
        nearmeCaseIdDetails: {
          id: getLsData("hospitalid") ? getLsData("hospitalid") : 0,
          name: getLsData("hospitalname") ? getLsData("hospitalname") : '',
          latitude: self.state.lat,
          longitude: self.state.lng,
          nearmeConfiguration: "Imonitor",
          address: getLsData("hospitaladdress") ? getLsData("hospitaladdress") : '',
        },
        offlineDate:
          this.state.offlineDate != "" && this.state.offlineDate
            ? this.state.offlineDate
            : moment(now).format("YYYY-MM-DD HH:mm:ss"),
        userDetails: {
          location: {
            coordinates: [lat, lng],
          },
          serialNumber: getLsData("deviceuuid"),
        },
        userId: userId,
      };
      params.push(tempobj)
    })
    console.log("params::", params,singleparams);
    if (navigator.onLine) {
      if (Object.keys(formObj) && Object.keys(formObj).length != 0) {
        if (this.checkValidation(params,singleparams)) {
          this.refs.submitbtn.setAttribute("disabled", "disabled");
          this.submitApiData(params,singleparams);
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
      this.refs.submitbtn.setAttribute("disabled", "disabled");
      this.saveOfflineServiceForm(params);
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

  //to get facility list data
  getFacilityList() {
    let self = this;
    let arr = [];
    var commid = self.props.communityuid;
    // if (navigator.geolocation) {
      // navigator.geolocation.getCurrentPosition(function (position) {
        // console.log("position:", position);
        // arr = [position.coords.latitude, position.coords.longitude];
        // console.log("arr::", arr);
        var param = {
          communityId: commid,
          region: self.state.regionvalue,
        };
        console.log("nearmesearchparams::", param);
        if (navigator.onLine) {
          // OffileDb.getData("NearmeList").then(function (result) {
          //   console.log("nearmelist result>>",result)
          //   if (!result.status && result.status != 404) {
          //     self.setState({
          //       getHospitalname: result.data,
          //     });
          //   // }else{
          //     ApiServices.getNearmeByCommunityId(param).then((res) => {
          //       try {
          //         console.log("getNearmeByCommunityId", res);
          //         if (res.data && res.data != "null" && res.data.status == 200) {
          //           console.log();
          //           self.setState({
          //             getHospitalname: res.data.data,
          //           });
          //           console.log("state>>>", self.state);
          //           OffileDb.setData("NearmeList", res.data.data)
          //         }
          //       } catch (err) {
          //         console.log("err::", err);
          //         var errorObj = {
          //           component: 'SurveyForm',
          //           method: 'getFacilityList',
          //           error: err
          //         }
          //         logError(errorObj);
          //       }
          //     });
          //   }
          // });
          ApiServices.getNearmeByCommunityId(param).then((res) => {
            try {
              console.log("getNearmeByCommunityId", res);
              if (res.data && res.data != "null" && res.data.status == 200) {
                self.setState({
                  getHospitalname: res.data.data,
                });
                console.log("state>>>", self.state);
                OffileDb.setData("NearmeList", res.data.data)
              }
            } catch (err) {
              console.log("err::", err);
              var errorObj = {
                component: 'SurveyForm',
                method: 'getFacilityList',
                error: err
              }
              logError(errorObj);
            }
          });
        }else{
          this.loadOfflineNearmeList();
        }
      // });
    // }
  }

  loadOfflineNearmeList() {
    var that = this;
    OffileDb.getData("NearmeList").then(function (result) {
      console.log("nearmelist result>>",result)
      if (!result.status && result.status != 404) {
        that.setState({
          getHospitalname: result.data,
        });
      }
    });
  }

  checkValidation(params,singleparams) {
    var flag = true;
    if(this.state.isSectionEnabled){
      params.map((obj,index) => {
        if (obj && obj.questionResponse && obj.questionResponse.length > 0) {
          var questionResponse = obj.questionResponse;
          if(questionResponse){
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
          }
        } else {
          flag = false;
        }
      })
    }else{
      if (singleparams && singleparams.questionResponse && singleparams.questionResponse.length > 0) {
        var questionResponse = singleparams.questionResponse;
        if(questionResponse){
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
        }
      } else {
        flag = false;
      }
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
        qobj &&
        qobj.dependentQuestionResponse &&
        qobj.dependentQuestionResponse.length == 0
      ) {
        flag = false;
      } else {
        var questionResponse = qobj.dependentQuestionResponse;
        if(questionResponse){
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
    }
    return flag;
  }

  increaseSurveyCount() {
    let { communityuid } = { ...this.props };
    let channel = `${communityuid}/survey/`;

    let data = {
      timestamp: Date.now(),
      communityid: communityuid,
      userid: getLsData("obj").userId,
      elType: 'survey'
    };

    db.ref(channel).push(data);
  }

  submitApiData(params,singleparams) {
    //var id = "surveyForm-" + params.surveyId;
    const { t } = this.props;
    const { tablist } = this.props;
    var self = this;
    this.state.isSectionEnabled ? (
      ApiServices.addCaseSetForSurveyMUltipleSections(params).then((res) => {
        try {
          if (res.data && res.data.data && res.data.status == 200) {
            this.increaseSurveyCount();
            //OffileDb.removeData(id)
            let scoremsg = "";
            if(res.data.data.messasge){       
              scoremsg = res.data.data.messasge;
            }
            let score = 0;
            if(res.data.data.score){
              score = res.data.data.score;
            }
            let scoreFlag = false;
            if(res.data.data.scoreFlag){
              scoreFlag = res.data.data.scoreFlag;
            }
            self.updatebottomsheet(false);
            swal({
              text: scoreFlag ? (t("Thank you for your response") + "\n"  + t("Your score is") + score + "\n" + (scoremsg)) : (t("Thank you for your response")),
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
                self.props.history.push("/layout/survey");
              }
            });
          }
        } catch (err) {
          console.log("err::", err);
          var errorObj = {
            component: 'SurveyForm',
            method: 'submitApiData',
            error: err
          }
          logError(errorObj);
        }
      })
    ) : (
      ApiServices.addCaseSetForSurveyUsingPOST(singleparams).then((res) => {
        try {
          if (res.data && res.data.data && res.data.status == 200) {
            this.increaseSurveyCount();
            //OffileDb.removeData(id)
            let scoremsg = "";
            if(res.data.data.messasge){         
              scoremsg = res.data.data.messasge;
            }
            let score = 0;
            if(res.data.data.score){
              score = res.data.data.score;
            }
            let scoreFlag = false;
            if(res.data.data.scoreFlag){
              scoreFlag = res.data.data.scoreFlag;
            }
            self.updatebottomsheet(false);
            let healthWorkerFlag = getLsData('healthworkerflag') ? getLsData('healthworkerflag') : false
            if(healthWorkerFlag) {
              swal({
                text: scoreFlag ? (t("Thank you for your response") + "\n"  + t("Your score is") + score + "\n" + (scoremsg)) : (t("Thank you for your response")),
  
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
                  self.props.history.push("/layout/patientsurveymenuscreen");
                }
              });
            } else {
            swal({
              text: scoreFlag ? (t("Thank you for your response") + "\n"  + t("Your score is") + score + "\n" + (scoremsg)) : (t("Thank you for your response")),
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
                self.props.history.push("/layout/survey");
              }
            })
            };
          }
        } catch (err) {
          console.log("err::", err);
          var errorObj = {
            component: 'SurveyForm',
            method: 'submitApiData',
            error: err
          }
          logError(errorObj);
        }
      })
    )
  }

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
    var compcolor  =  getLsData('componentbgcolor')
    let colorStyles = templateID == 2 ? { background: compcolor } : {};
    let tilecolor = templateID == 2 ? { color: compcolor } : {};
    if (!location.state) {
    }

    console.log(this.state.serviceDetails);

    return (
      <div className="gk-page getknowledge-page getknowledgeable_page">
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

        <div className="gridcontainer">
          {
            // this.props.location.state ? <div className="surveytitlediv"  style={tilecolor}>{this.props.location.state.name}</div> : this.props.serviceObj ? <div className="surveytitlediv" style={tilecolor}>{this.props.serviceObj.name}</div> : <div className="surveytitlediv" style={tilecolor}>{this.state.sectionDetails.name}</div>
          }

          {/* {
            this.state.isSectionEnabled && (
              <div className="sectiontiltediv" style={{ background: this.props.componentbgcolor }}>
                <p className="zero">{t(this.state.sectionDetails.name)}</p>
              </div>
            )
          } */}

          <form
            id="surveyform"
            className="surveyform"
            onSubmit={this.handleSubmit}
          >
            <div
              className={
                templateID == 2
                  ? "forumlistdivholder surveylistformdivholder"
                  : "forumlistdivholder getinvo_inner_questiondiv"
              }
            >
              {this.state.isLoading ? (
                <Loader isLoading={this.state.isLoading} />
              ) : this.state && this.state.serviceDetails && this.state.serviceDetails.length == 0 &&
                navigator.onLine == false ? (
                <div className="no-internet" onClick={this.syncOnlineData}>
                  <div className="offline-icon">
                    <WifiOffIcon />
                  </div>
                  <div className="offline-desc">
                    {t("You are in offline mode")}
                  </div>
                </div>
              ) : (
                // ? (
                //   // <p>{/*t('No Data Found')*/}</p>
                //   <Loader isLoading={true} />
                // ) : (

                this.state && this.state.serviceDetails && this.state.serviceDetails.map((sObj) => {
                  return (
                    <>
                      {this.state.isSectionEnabled && <div className="surveytitlediv">{sObj.sectionName}</div>}
                      {sObj.questionnaire.map((Obj) => {
                        if (Obj.question) {
                          return (
                            <Questionnaire
                              question={Obj}
                              updatebottomsheet={this.updatebottomsheet}
                              nearmeDet={this.handlechange}
                              dependflag={false}
                              nearmeflag={false}
                              nearmeFacilityDet={this.handleRegionChange}
                              hospitalarr={this.state.getHospitalname}
                              regionarr={this.state.getRegionName}
                              updateUrl={this.updateUrl}
                            />
                          );
                        }
                      })}
                    </>
                  );
                })
              )}
            </div>
            {
              templateID != 1 && (
                <div className="reportform-actionbtndiv">
                  <EvidenceCapture updatebottomsheet={this.updatebottomsheet} updateUrl={this.updateUrl} id={this.props.serviceObj?this.props.serviceObj.id:this.props.location.state.id} ></EvidenceCapture>
                </div>
              )
            }
            {templateID == 1 && <EvidenceCapture updatebottomsheet={this.updatebottomsheet} updateUrl={this.updateUrl} id={this.props.serviceObj?this.props.serviceObj.id:this.props.location.state.id}></EvidenceCapture>}
            <div className="text-center reportsubmitbtn-divholder">
              <Button
                type="submit"
                variant="contained"
                color="primary"
                disableElevation
                className="reportsubmitbtn"
                style={colorStyles}
                disabled={this.state && this.state.serviceDetails && this.state.serviceDetails.length == 0 ? true : false}
                ref="submitbtn"
              >
                {t("Submit")}
              </Button>
            </div>

           
          </form>
        </div>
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

const transSurveyForm = withTranslation()(SurveyForm);
const ThemeSurveyForm = withTheme(transSurveyForm);
// const FinalServiceForm = withStyles(ThemeServiceForm);
const routeSurveyForm = withRouter(ThemeSurveyForm);
export default connect(mapStateToProps, {})(routeSurveyForm);
