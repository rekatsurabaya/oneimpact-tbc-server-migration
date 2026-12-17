import React, { Component } from "react";
import { withTranslation } from "react-i18next";
import {  withRouter } from "react-router-dom";
import { connect } from "react-redux";
import Grid from "@material-ui/core/Grid";
import imgUrl from "../../assets/images/imageUrl.js";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import Services from "../../api/api";
import OffileDb from '../../config/pouchDB';
import Loader from "../loaders/loader";
import Customcircularprogress from "./Customcircularprogress.js";
import Feedback from "../Feedback";
import ArrowBackIosIcon from "@material-ui/icons/ArrowBackIos";
import IconButton from "@material-ui/core/IconButton";
import { setLsData, getLsData } from "../../service/lsencryption";
import { logError } from "../../helpers/auth";


// const Feedback = lazy(() => import('../Feedback'));
// const Customcircularprogress = lazy(() => import('./Customcircularprogress.js'));
// const Loader = lazy(() => import('../loaders/loader'));



// const Feedback = lazy(() => import('../Feedback'));
// const Customcircularprogress = lazy(() => import('./Customcircularprogress.js'));
// const Loader = lazy(() => import('../loaders/loader'));


class Header extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isLoading: false,
      appversion: "1.0.0",
      feedbackflag: "false",
      headerLogo: imgUrl.logo,
      footerLogo: imgUrl.poweredby,
      brandaing: [],
      headerLongLogo: imgUrl.longlogo,
    };
    this.handleClickBack = this.handleClickBack.bind(this);
  }

  componentDidMount() {
    OffileDb.setDatabase()
    let deviceuuid = getLsData('deviceuuid');
    // this.getAppVersion()
    this.getCommunityPrefrence();
    //this.getAppLogos()

  }


  getAppVersion() {
    var param = {
      id: this.props.communityuid,
    };
    if(navigator.onLine){
      Services.getAppVersion(param).then((res) => {
        try {
          if(res.status != 200 || res == "Error: Network Error"){
            console.log("incoming")
            this.setState({
              isLoading:false
            })
          }
          this.setState({ appversion: res.data.data.appVersion,
            isLoading: false });
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'Header',
            method: 'getAppVersion',
            error: err
          }
          logError(errorObj);
        }
      })
    }else{
      console.log("incoming")
        this.setState({
          isLoading:false
        })
    }
  }

  getAppLogos() {
    let that = this;
    if (navigator.onLine) {
      var param = {
        communityId: that.props.communityuid,
      };
      OffileDb.getData('applogos').then(function (result) {
        console.log("applogos result",result)
        if (!result.status && result.status != 404) {
          let hlogo = result.data.brandingDetails.filter(o => o.tagline == "headerlogo").map(o => o.icon)[0] || imgUrl.logo;
          let flogo = result.data.brandingDetails.filter(o => o.tagline == "footerlogo").map(o => o.icon)[0] || imgUrl.poweredby;
          that.setState({
            headerLogo: hlogo,
            footerLogo: flogo,
            isLoading: false
          });
        }else{        
          Services.getCommunityBrandingByCommunityId(param).then((res) => {
            try {
              console.log(res)
              if(res.status != 200 || res == "Error: Network Error"){
                console.log("incoming")
                that.setState({
                  isLoading:false
                })
              }
              if (res.status == 200 && res.data.data && res.data.data.isLogoVisible) {
                let hlogo = res.data.data.brandingDetails.filter(o => o.tagline == "headerlogo").map(o => o.icon)[0] || imgUrl.logo;
                let flogo = res.data.data.brandingDetails.filter(o => o.tagline == "footerlogo").map(o => o.icon)[0] || imgUrl.poweredby;
                that.setState({
                  headerLogo: hlogo,
                  footerLogo: flogo,
                  isLoading:false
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
                component: 'Header',
                method: 'getAppLogos',
                error: err
              }
              logError(errorObj);
            }
          })
        }
      });
    }else{
      that.setState({
        isLoading:false
      })
      console.log("offline")
      that.getAppLogosOffline();
    }
  }

  getAppLogosOffline() {
    var that = this;
    OffileDb.getData("applogos").then(function (result) {
      console.log("applogos result", result)
      if (!result.status && result.status != 404) {
        let hlogo = result.data.brandingDetails.filter(o => o.tagline == "headerlogo").map(o => o.icon)[0] || imgUrl.logo;
        let flogo = result.data.brandingDetails.filter(o => o.tagline == "footerlogo").map(o => o.icon)[0] || imgUrl.stoptblogo;
        let logovisiblee = result.data.isLogoVisible;
        console.log("logovisiblee::", logovisiblee)
        that.setState({
          headerLogo: hlogo,
          footerLogo: flogo,
          logovisible: logovisiblee,
          isLoading: false
        });
      }
    });
  }

  getCommunityPrefrence() {
    let that = this;
    if (navigator.onLine) {
      var para = { "communityId": that.props.communityuid, }

      OffileDb.getData("feedbackflag").then(function (result) {
        console.log("feedbackflag result", result)
        if (!result.status && result.status != 404) {
          that.setState({
            feedbackflag: result.data.feedbackMobileFlag
          })
        }
        else{
          Services.getCommunitySectionLinking(para).then((res) => {
            try {
              if(res.status != 200 || res == "Error: Network Error"){
                console.log("incoming")
                that.setState({
                  isLoading:false
                })
              }
              if (res && res.data && res.data.status == 200 && res.data.data.length > 0) {
                if (Object.keys(res.data.data[0].keyValueMap) && Object.keys(res.data.data[0].keyValueMap).length > 0) {
                  console.log(res.data.data[0])
                  that.setState({
                    feedbackflag: res.data.data[0].feedbackMobileFlag
                  })
                  OffileDb.setData('feedbackflag', res.data.data[0])
                  console.log(that.state.feedbackflag)
                }
                that.setState({ isLoading: false });
              } else {
                that.setState({ isLoading: false });
              }
            } catch (err) {
              console.log("err::", err)
              var errorObj = {
                component: 'Header',
                method: 'getCommunityPrefrence',
                error: err
              }
              logError(errorObj);
            }
          })
        }
      });
      setLsData("feedbackflag",that.state.feedbackflag)
    }else{
      that.setState({
        isLoading:false
      })
    }
  }

  handleClickBack() {
    //console.log(history, history.location.pathname)
    this.props.history.goBack();
  }

  render() {
    const { t } = this.props;
    const { templateID } = this.props;
    let colorStyles = templateID == 2 ? { color: getLsData('componentbgcolor') } : {};

    return (
      <>
        {
          templateID == 1 ? (
            <div className="template1-hader">
              <Loader isLoading={this.state.isLoading} />
              <div className="gridcontainer">
                <Grid container spacing={3} className=" headerContianer">
                <Grid item xs={1}>
                  {
                    window.location.hash === '#/Userlogin' &&   
                      <IconButton
                        edge="start"
                        className="onboardingback"
                        color="inherit"
                        aria-label="menu"
                        onClick={() => this.handleClickBack()}
                      >
                        <ArrowBackIosIcon style={{colorStyles,transform:'scale(1.5)'}} />
                      </IconButton>
                    }
                    </Grid>
                  <Grid item xs={11} >
                    {
                      (this && this.state && this.state.feedbackflag) ? <Feedback></Feedback> : ""
                    }
                    <p className=" text-center">
                      {this.state.isLoading ? (
                        <Loader isLoading={this.state.isLoading} />
                      ) : (<img width="251" height="60" src={this.state.headerLongLogo} />)
                      }
                    </p>
                    {/* <p className="zero text-center steptitle text-version"><span>{"V: " + this.state.appversion}</span></p> */}
                  </Grid>
                </Grid>
              </div>
            </div>) : (
              <div className="template1-hader">
              <Loader isLoading={this.state.isLoading} />
              <div className="gridcontainer">
                <Grid container spacing={3} className=" headerContianer">
                <Grid item xs={1}>
                  {
                    window.location.hash === '#/Userlogin' &&   
                      <IconButton
                        edge="start"
                        className="onboardingback"
                        color="inherit"
                        aria-label="menu"
                        onClick={() => this.handleClickBack()}
                      >
                        <ArrowBackIosIcon style={{colorStyles,transform:'scale(1.5)'}} />
                      </IconButton>
                    }
                    </Grid>
                  <Grid item xs={11} >
                    {
                      (this && this.state && this.state.feedbackflag) ? <Feedback></Feedback> : ""
                    }
                    <p className=" text-center">
                      {this.state.isLoading ? (
                        <Loader isLoading={this.state.isLoading} />
                      ) : (<img width="251" height="60" src={this.state.headerLongLogo} />)
                      }
                    </p>
                    {/* <p className="zero text-center steptitle text-version"><span>{"V: " + this.state.appversion}</span></p> */}
                  </Grid>
                </Grid>
              </div>
            </div>
            )
        }


      </>
    );
  }
}

const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    communityuid: storeState.communityId,
    templateID: getLsData('templateID') != null ? getLsData('templateID') : storeState.templateID,
    langId: storeState.langId,
    selectedComponentObj: {},
  };
};

// const ThemeKnowYourRights = withTheme(KnowYourRights);
// const FinalThemeKnowYourRights = withStyles(useStyles)(ThemeKnowYourRights);
//const routeSettings = withRouter(Settings);
//export default connect(mapStateToProps, {})(routeSettings);

let routeOnboarding = withRouter(Header)
let transonboarding = withTranslation()(routeOnboarding);
export default connect(mapStateToProps, {})(transonboarding);

