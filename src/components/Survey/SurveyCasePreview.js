import React, { Component } from "react";
import swal from "sweetalert";
import {withTranslation} from "react-i18next";
import {connect } from "react-redux";
import {withRouter} from "react-router-dom";
import {withTheme} from "@material-ui/core/styles";
import Loader from "../loaders/loader";
import Questionnaire from "./CassePreviewQuestionnaire";
import ApiServices from "../../api/api";
import OffileDb from '../../config/pouchDB';
import { getLsData } from "../../service/lsencryption";
import { logError } from "../../helpers/auth";

var localid = null;
class SurveyCasePreview extends Component {
  constructor(props) {
    super(props);

    this.state = {
      isLoading: false,
      serviceDetails: [],
      lat: "",
      lng: "",
      arr: [],
      imageURLs: [],
      surveyheader: [],
      audioURLs: [],
      videoURLs: []
    };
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
    /**END GET LATITUBE & LONGITUDE */


    if (this.props.inlineForm) {
      this.setState({ inlineForm: true })
      this.loadCaseForm(this.props.serviceObj);
    } else {
      if (!this.props.location.state) {
        this.props.history.goBack();
      } else if (this.props.location.state.formType == "caseform") {
        this.loadCaseForm(this.props.location.state);
      }
    }

  }

  loadCaseForm(obj) {
    this.loadCaseApiForm(obj)
  }

  loadCaseApiForm(obj) {
    if (navigator.onLine && this.props) {
      localid = "surveyCaseDetails" + obj.caseSetSurveyId
      var param = {
        "caseSetSurveyId": obj.caseSetSurveyId,
        "languageId": this.props.langId,
        multipleSections: this.props && this.props.location && this.props.location.state && this.props.location.state.multipleSection ? this.props.location.state.multipleSection : false,
      }
      ApiServices.getCaseSetSurveyDetails(param).then((res) => {
        try {
          if (res.status == 200) {
            this.setState({
              serviceDetails: res.data.data,
              surveyheader: Object.values(res.data.data.sectionIdNameMap),
              isLoading: false,
            });
            OffileDb.setData(localid, res.data.data)
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'SurveyCasePreview',
            method: 'loadCaseApiForm',
            error: err
          }
          logError(errorObj);
        }
      });
    }
  }

  loadOfflineData(obj) {
    var that = this
    const { t } = this.props;
    var id = "surveyCaseDetails" + obj.caseSetSurveyId
    OffileDb.getData(id).then(function (result) {
      console.log(result)
      if (result.status && result.status == 404) {
        if (!navigator.onLine) {
          swal({
            text: t("Offline data is not available"),
            icon: "success",
            button: t("Ok"),
          }).then((val) => {
            that.props.history.push("/layout/survey");
          });
        } else {
          that.loadCaseApiForm(obj)
        }
      } else {
        that.setState({
          serviceDetails: result.data,
          isLoading: false
        });
      }
    });
  }


  render() {
    const { location } = { ...this.props };
    const { t } = this.props;
    const { templateID } = this.props;
    let array = []
    let self = this;
    OffileDb.getData(localid).then(function (result) {
      if (result.status && result.status == 404) {
        var len = self.state.surveyheader.length;
        var i = 0;
        for (i = 0; i < len; i++) {
          array.push({
            key: self.state.surveyheader[i],
            response: self.state.serviceDetails.questionnaires[i],
          });
        }
        self.setState({
          arr: array
        })
    } else {
        var len = self.state.surveyheader.length;
        var i = 0;
        for (i = 0; i < len; i++) {
          array.push({
            key: result.data.sectionIdNameMap[i],
            response: result.data.questionnaires[i],
          });
        }
        self.setState({
          arr: array
        })
      }
    });
    if (!location.state) {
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
          <form id="surveyCasePreviewform" className="surveyPreviewForm">
            <div className={templateID == 2 ? "forumlistdivholder" : "forumlistdivholder getinvo_inner_questiondiv"}>
              {this.state.isLoading ? (
                <Loader isLoading={this.state.isLoading} />
              ) : (
                this.props.location.state.multipleSection == false ? (
                  this.state.serviceDetails.questionnaire == null ? (
                    <Loader isLoading={true} />
                  ) : (
                  this.state.serviceDetails.questionnaire.map((Obj) => {
                    if (Obj.type != null) return <Questionnaire question={Obj} />;
                  })
                )
              ) : (
                this.state.arr == null ? (
                  <Loader isLoading={true} />
                ) : (
                  this.state.arr.map((Objs) => {
                    return (
                      <>
                        {<div className="surveytitlediv">{Objs.key}</div>}
                        {
                          Objs.response.map((Obj) => {
                            if(Obj.type != null)  return <Questionnaire question={Obj} />;  
                          })
                        }
                      </>
                    )
                  }))
                )
              )
              }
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
    componentbgcolor: storeState.componentbgcolor
  };
};

const tSurveyCasePreview = withTranslation()(SurveyCasePreview);
const ThemeSurveyForm = withTheme(tSurveyCasePreview);
const routeSurveyForm = withRouter(ThemeSurveyForm);
export default connect(mapStateToProps, {})(routeSurveyForm);
