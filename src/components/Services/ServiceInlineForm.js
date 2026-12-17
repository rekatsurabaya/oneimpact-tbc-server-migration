import React, { Component } from "react";
import { withTranslation} from "react-i18next";
import * as _ from "lodash";
import swal from "sweetalert";
import serialize from "form-serialize";
import moment from 'moment';
import { connect } from "react-redux";
import {withRouter} from "react-router-dom";
import {withTheme} from "@material-ui/core/styles";
import Button from "@material-ui/core/Button";
import Loader from "../loaders/loader";
import Questionnaire from "./Questionnaire";
import EvidenceCapture from "./EvidenceCapture";
import ApiServices from "../../api/api";
import OffileDb from '../../config/pouchDB';
import {setLsData, getLsData, removeLsData}  from "../../service/lsencryption";
import { logError } from "../../helpers/auth";
class ServiceForm extends Component {
  constructor(props) {
    super(props);

    this.state = {
      isLoading: false,
      serviceDetails: [],
      lat: "",
      lng: "",
      imageURLs: [],
      audioURLs: [],
      videoURLs: [],
      offlineDate: '',
    };
    this.handleSubmit = this.handleSubmit.bind(this);
    this.updateUrl = this.updateUrl.bind(this);

  }


  componentDidMount() {
    var self = this;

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
          zoom: 13
        });
      },
      null,
      options
    );
    this.getQuestionsByServiceId(this.props.serviceObj);
  }

  getQuestionsByServiceId(obj) {
    this.loadOfflineData(obj)
    if (navigator.onLine) {
      this.setState({ isLoading: true });
      var localid = "serviceDetails" + obj.id
      var param = {
        communityId: obj.communityId,
        languageId: this.props.langId,
        serviceId: obj.id,
      };
      ApiServices.getQuestionsByServiceId(param).then((res) => {
        try{
          if (res && res.data && res.data.data && res.data.data.length > 0) {
            this.setState({
              serviceDetails: res.data.data,
              isLoading: false,
            });
            OffileDb.setData(localid, res.data.data)
          }
        }catch(err){
          console.log("err::", err)
          var errorObj = {
            component: 'ServiceInlineForm',
            method: 'getQuestionsByServiceId',
            error: err
          }
          logError(errorObj);
        }
      });
    } else {
    }
  }

  loadOfflineData(obj) {
    var that = this
    const { t } = this.props;
    var id = "serviceDetails" + obj.id
    var formID = "serviceForm-" + obj.id
    OffileDb.getData(id).then(function (result) {
      if (result.status && result.status == 404) {
        if (!navigator.onLine) {
          swal({
            text: t("Offline data is not available"),
            icon: "success",
            button: t("Ok"),
          }).then((val) => {
            //that.props.history.push("/layout/services");
          });
        }
      } else {
        that.setState({
          serviceDetails: result.data,
          isLoading: false
        });
        //that.loadOfflineServiceForm(obj)
      }
    });
  }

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
    serviceDetails.forEach(obj => {
      questionarr = [...questionarr, ...obj.questionnaire]
    })

    questionarr.forEach((qobj) => {
      var id = qobj.id
      var value = formObj[id] != undefined ? formObj[id] : '';
      qobj.response = {
        value: Array.isArray(value) ? value : [value]
      }
      qobj.responseExtension = {
        audioURLs: self.state.audioURLs,
        comments: "",
        imageURLs: self.state.imageURLs,
        reviews: "",
        summary: "",
        videoURLs: self.state.videoURLs,
      };
      if (qobj && qobj.dependentQuestionsList && qobj.dependentQuestionsList.length > 0) {
        this.checkDependentResponsed(qobj, formObj)
      }
      questionnaireArr.push(qobj);

    })
    var now = new Date();
    let params = {
      caseStatus: {
        id: "1",
        status: "Open",
      },
      communityId: communityuid,
      languageId: langId,
      questionResponse: questionnaireArr,
      serviceId: serviceDetails[0].serviceId,
      offlineDate: this.state.offlineDate != '' && this.state.offlineDate ? this.state.offlineDate : moment(now).format('YYYY-MM-DD HH:mm:ss'),
      userDetails: {
        location: {
          coordinates: [lat, lng],
        },
        serialNumber: getLsData("deviceuuid"),
      },
      userId: getLsData("obj").userId,
    };

    console.log(params)

    if (navigator.onLine) {
      // if(params.questionResponse) {
      if (params && params.questionResponse && params.questionResponse.length > 0) {
        this.refs.submitbtn.setAttribute("disabled", "disabled");
        this.submitApiData(params)
      } else {
        swal({
          text: t("Please select an option for reporting an issue"),
          icon: "warning",
          button: t("Ok"),
        })
      }
      // }
    } else {
      this.refs.submitbtn.setAttribute("disabled", "disabled");
      this.saveOfflineServiceForm(params)
    }
  }


  checkDependentResponsed(questionobj, obj) {
    if (questionobj.dependentQuestionsList) {
      questionobj.dependentQuestionResponse = this.getDependentResponse(questionobj.dependentQuestionsList, obj)
      if (questionobj.dependentQuestionsList) {
        questionobj.dependentQuestionsList.forEach(q => {
          this.checkDependentResponsed(q, obj)
        })

      }
    }
  }

  getDependentResponse(depenArr, formObj) {
    var arr = []
    depenArr.forEach(obj => {
      //var id = obj.questionId
      var id = obj.id
      if (formObj[id] != undefined) {
        obj.response = {
          value: Array.isArray(formObj[id]) ? formObj[id] : [formObj[id]],
        };
        arr.push(obj)
      }
    })
    return arr;
  }

  checkValidation(params) {
    var flag = true
    if (params && params.questionResponse && params.questionResponse.length > 0) {
      params.questionResponse.forEach(obj => {
        if (obj.isMandatory) {
          if (obj && obj.dependentQuestionsList && obj.dependentQuestionsList != null && obj.dependentQuestionsList.length > 0) {
            if (obj && obj.dependentQuestionsList && obj.dependentQuestionsList.length > 0 && obj.dependentQuestionResponse.length == 0) {
              flag = false
            }
          }
        }
      })
    } else {
      flag = false
    }
    return flag
  }


  submitApiData(params) {
    var self = this;
    const { t } = this.props;
    const { tablist } = this.props;
    //var id = "serviceForm-" + params.serviceId
    ApiServices.addCaseForService(params).then((res) => {
      try{
        if (res.data.status == 200) {
          //OffileDb.removeData(id)
          swal({
            text: t("We are sorry that you are facing a TB challenge Our team will do our best to respond to the challenge you reported We will be in touch shortly"),
            icon: "success",
            button: t("Send"),
          }).then((val) => {
            removeLsData('hospitalname');
            removeLsData('hospitalid');
            removeLsData('hospitaladdress');
            if (tablist && tablist.length == 1) {
              self.props.history.push("/layout");
            } else {
              self.props.handleChangeIndex(1);
            }
          });
        }
      }catch(err){
        console.log("err::", err)
        var errorObj = {
          component: 'ServiceInlineForm',
          method: 'submitApiData',
          error: err
        }
        logError(errorObj);
      }
    });
  }

  saveOfflineServiceForm(params) {
    var self = this;
    const { t } = this.props;
    swal({
      title: t("Unstable internet connection"),
      text: t("Issue reported successfully in offline mode"),
      icon: "success",
      button: t("Ok"),
    }).then((val) => {
      self.saveOfflineReportList(params)
      //var id = "serviceForm-" + params.serviceId
      //OffileDb.setData(id, params)
      //self.props.history.push("/layout/services");
    });
  }

  saveOfflineReportList(params) {
    var self = this;
    params.serviceName = this.props.location.state.name
    OffileDb.getData('serviceOfflineReportList').then(function (result) {
      if (!result.status && result.status != 404) {
        result.data.push(params)
        var updatedata = result.data;
        OffileDb.setData('serviceOfflineReportList', updatedata)
        //self.props.history.push("/layout/services");
      } else {
        OffileDb.setData('serviceOfflineReportList', [params])
        //self.props.history.push("/layout/services");
      }
    })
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




  updateUrl(url, type) {
    if (type == 'image') {
      var arr = this.state.imageURLs;
      arr.push(url)
      this.setState({ imageURLs: arr })
    } else if (type == 'video') {
      var arr = this.state.videoURLs;
      arr.push(url)
      this.setState({ videoURLs: arr })
    } else if (type == 'audio') {
      var arr = this.state.audioURLs;
      arr.push(url)
      this.setState({ audioURLs: arr })
    }
  }



  render() {
    const { location } = { ...this.props };
    const { t } = this.props;
    const { templateID } = this.props;
    let colorStyles = templateID == 2 ? { background: this.props.componentbgcolor } : {};

    if (!location.state) {
      //this.props.history.push("/layout/getknowyourrightsdetail");
    }
    return (
      <div className="gk-page getknowledgeable_page">
        {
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
        }

        <div className="gridcontainer">
          <form id="surveyform" onSubmit={this.handleSubmit}>
            <div className={templateID == 2 ? "forumlistdivholder reportlistformdivholder" : "forumlistdivholder getinvo_inner_questiondiv"}>
              {this.state.isLoading ? (
                <Loader isLoading={this.state.isLoading} />
              ) : this.state && this.state.serviceDetails && this.state.serviceDetails.length == 0 ? (
                // <p>{t('No Data Found')}</p>
                <Loader isLoading={true} />
              ) : (
                this.state.serviceDetails.map((sObj) => {
                  return sObj.questionnaire.map((Obj) => {
                    return <Questionnaire question={Obj} />;
                  })
                })
              )}
            </div>

            <div className="text-center reportsubmitbtn-divholder">
              <Button
                style={colorStyles}
                type="submit"
                variant="contained"
                color="primary"
                disableElevation
                className="reportsubmitbtn"
                ref="submitbtn"
              >
                {t('Submit')}
              </Button>
            </div>
            {
              templateID != 1 && (
                <div className="reportform-actionbtndiv">
                  <EvidenceCapture updateUrl={this.updateUrl}></EvidenceCapture>
                </div>
              )
            }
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
    componentbgcolor: storeState.componentbgcolor
  };
};

const transServiceForm = withTranslation()(ServiceForm);
const ThemeServiceForm = withTheme(transServiceForm);
// const FinalServiceForm = withStyles(ThemeServiceForm);
const routeServiceForm = withRouter(ThemeServiceForm);
export default connect(mapStateToProps, {})(routeServiceForm);
