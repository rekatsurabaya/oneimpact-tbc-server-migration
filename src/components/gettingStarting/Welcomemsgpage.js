import React, { Component } from "react";
import { v4 as uuidv4 } from "uuid";
import { withTranslation } from "react-i18next";
import { connect } from "react-redux";
import Grid from "@material-ui/core/Grid";
import NavigateBeforeIcon from "@material-ui/icons/NavigateBefore";
import Slider from "react-slick";
import NavigateNextIcon from "@material-ui/icons/NavigateNext";
import Button from "@material-ui/core/Button";
import imgUrl from "../../assets/images/imageUrl.js";
import { Link, withRouter } from "react-router-dom";
import Services from "../../api/api";
import parse from 'html-react-parser';
import OffileDb from '../../config/pouchDB';
import ImageSlider from "./sliderMain.js";
import images from "../../assets/images/sliderInfo.js";
import Header from "./Header";
import { setLsData, getLsData, removeLsData } from "../../service/lsencryption";
import { logError } from "../../helpers/auth.js";
class Wecomemsgpage extends Component {
  constructor(props) {
    super(props);

    this.state = {
      isLoading: false,
      WelcomeText: "",
      Icon: "",
      logovisible: false,
      headerLogo: imgUrl.longlogo,
      footerLogo: imgUrl.poweredby,
      oldSlide: 0,
      activeSlide: 0,
      activeSlide2: 0
    };
    this.addGuestUser = this.addGuestUser.bind(this);
    this.getContent = this.getContent.bind(this);
  }
  componentDidMount() {
    OffileDb.setDatabase()
    this.getContent();
    this.getAppLogos();
  }

  handleBackClick() {
    this.props.history.push(`/Onboarding`);
  }

  getContent() {
    this.loadOfflineData()
    if (navigator.onLine) {
      var params = {
        "communityId": this.props.communityuid,
        "contentId": 76,
        "languageId": this.props.langId,
      };
      console.log("getWelcomeContent param>>", params);
      Services.getStaticContent(params).then((res) => {
        try {
          if (res.data.status == 200) {
            this.setState({
              WelcomeText: res.data.data.contentList[0].description,
              Icon: res.data.data.contentList[0].icon,
            })
            OffileDb.setData('welcomepage', res.data.data)
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'Welcomemesgpage',
            method: 'getContent',
            error: err
          }
          logError(errorObj);
        }
      });
    }
  }

  loadOfflineData() {
    var that = this
    OffileDb.getData('welcomepage').then(function (result) {
      if (result.status && result.status == 404) {
      } else {
        that.setState({
          WelcomeText: result.data.contentList[0].description,
          Icon: result.data.contentList[0].icon,
          isLoading: false
        });
      }
    });
  }

  next() {
    this.slider.slickNext();
  }
  previous() {
    this.slider.slickPrev();
  }

  getAppLogos() {
    var that = this
    if (navigator.onLine) {
      OffileDb.getData('applogos').then(function (result) {
        if (!result.status && result.status != 404 && result.data.data && result.data.data.isLogoVisible) {
          let hlogo = result.data.brandingDetails.filter(o => o.tagline == "headerlogo").map(o => o.icon)[0] || imgUrl.logo;
          let flogo = result.data.brandingDetails.filter(o => o.tagline == "footerlogo").map(o => o.icon)[0] || imgUrl.poweredby;
          let logovisiblee = result.data.data.isLogoVisible;
          console.log("logovisiblee::", logovisiblee)
          that.setState({
            headerLogo: hlogo,
            footerLogo: flogo,
            logovisible: logovisiblee,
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
                component: 'Welcomemesgpage',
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

  addGuestUser() {
    console.log("addGuestUser>", uuidv4());
    let channelType = '';
    if (!window.cordova) {
      channelType = 'webapp'
    }
    let uuid = uuidv4();
    setLsData('deviceuuid', uuid);
    var param = {
      communicationDetails: {
        fcmId: getLsData('fcmToken'),
        channel: channelType
      },
      communityId: this.props.communityuid,
      deviceDetails: {
        serialNumber: uuid,
      },
      preferredLanguageId: this.props.langId,
    };
    console.log(JSON.stringify(param));
    Services.addApplicant(param).then((res) => {
      try {
        console.log("blank addApplicant", res);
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
          this.props.history.push("/Thankspage1");
        }
      } catch (err) {
        console.log("err::", err)
      }
    });
  }

  redirectToNextPage() {
    var self = this;
    var contentList = getLsData('contentList');
    console.log(contentList)
    if (contentList && contentList.filter(obj => obj.contentId == 73 && obj.isactive).length > 0) {
      if (contentList && contentList.filter(obj => obj.contentId == 73 && obj.isactive && obj.viewType == "Vertical view").length > 0) {
        self.props.history.push(`/Onboardingslider`);
      } else {
        self.props.history.push(`/OnboardingRegVertical`);
      }
    } else {
      //self.props.history.push(`/Onboardingslider`);
      this.addGuestUser();
    }
    // for(var i = 0; i < contentList.length; i++){
    //   if(contentList[i].contentId == 75 && contentList[i].isactive == true){
    //     self.props.history.push(`/Onboardingslider`);
    //     break;
    //   }
    // }
  }

  redirectToBackPage() {
    var self = this;
    var contentList = getLsData('contentList');
    console.log(contentList)
    if (contentList && contentList.filter(obj => obj.contentId == 74 && obj.isactive).length > 0) {
      self.props.history.push(`/tos1`);
    } else {
      self.props.history.push(`/Onboarding`);
    }
  }

  handleClick() {
    this.props.history.push(`/Onboardingslider`);
  }

  render() {
    const { t } = this.props;
    var settings = {
      dots: false,
      infinite: false,
      arrows: false,
      speed: 500,
      slidesToShow: 1,
      swipeToSlide: true,
      adaptiveHeight: true,
      slidesToScroll: 1,
      fade: false,
      beforeChange: (current, next) => this.setState({ oldSlide: current, activeSlide: next }),
      afterChange: current => this.setState({ activeSlide2: current })
    };
    if (this.state.oldSlide == 1) {
      this.handleClick()
    }
    const { templateID } = this.props;
    return (
      templateID == 1 ? (


        <div className="newbenfsliderpage">
          <div className="benfslidertopsection">
            <Grid container spacing={2} className="gridcontainer">
              <div className="benfslidertopheader w-100">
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
          </div>
          <div className="sliderpagecontent welcomepage">
            <Grid container spacing={2} className="gridcontainer">
              <div className="w-100 getstartedholder">
                <Grid
                  container
                  spacing={2}
                  className="gridcontainer getstartedsection welcomepagediv"
                >
                  <Grid item xs={12}>
                    <Slider {...settings} ref={(c) => (this.slider = c)}>
                      <div>
                        <p className="text-center sliderimageholder">
                          <img className="" src={imgUrl.slidefirst} />
                        </p>
                        <p className="slidertextdesc">
                          {t(
                            "Get to know your rights access information on Tuberculosis TB"
                          )}
                        </p>
                      </div>
                      <div>
                        <p className="text-center sliderimageholder">
                          <img className="" src={imgUrl.slidesecond} />
                        </p>
                        <p className="slidertextdesc">
                          {t(
                            "Know whats around you Find nearest TB facilities to get care access"
                          )}
                        </p>
                      </div>
                      {/* <div>
                        <p className="text-center sliderimageholder">
                          <img className="" src={imgUrl.slidefirst} />
                        </p>
                        <p className="slidertextdesc">
                          {t(
                            "Get to know your rights access information on Tuberculosis TB"
                          )}
                        </p>
                      </div> */}
                    </Slider>
                    {/* <ImageSlider images={images}></ImageSlider> */}
                  </Grid>
                </Grid>
              </div>
            </Grid>
            <Grid container spacing={2} className="gridcontainer">
              <div className="w-100 getstartedholder">
                <Grid
                  container
                  spacing={2}
                  className="gridcontainer getstartedsection"
                >
                  <Grid item xs={12}>
                    <p className="text-center mt-0px">
                      <button
                        className="getstartedbtn"
                        onClick={() => this.next()}
                      >
                        {t("Next")}
                      </button>
                    </p>
                    <p>
                      <a
                        className="skiplinkbtn"
                        onClick={() => this.handleClick()}
                      >
                        {t("Skip")}<NavigateNextIcon></NavigateNextIcon>
                      </a>
                    </p>
                  </Grid>
                </Grid>
              </div>
            </Grid>
          </div>
        </div>
      ) : (
        <div className="onboarding-page langpref-page fulllengthpage selectlangpage">
          <div className="gridcontainer">
            <Grid container spacing={3} className="gridcontainer">
              <Header></Header>

              <Grid item xs={12} className="onboardingsliderdivcontent2">
                <div className="welcomepage onboardingslider-container text-center">
                  <p className="text-center mb-0 zero mt-60px">
                    {/* <img className="oneimpactlogoimg imgmiddle w-30percent animate__animated animate__zoomIn animate__faster"
                    src={this.state.Icon}
                  /> */}
                  </p>
                  {/* <h3 className="color-green text-center zero animate__animated animate__zoomIn animate__faster">
                  Welcome to the
                </h3> */}
                  {/* <h3 className="color-green text-center zero animate__animated animate__zoomIn animate__faster"> */}
                  {parse(this.state.WelcomeText)}
                  {/* </h3> */}
                  <p className=" text-center mt-60px mb-20px">
                    {/* Would you want to register? */}
                  </p>
                  <p className="text-center">
                    <Link onClick={() => this.redirectToNextPage({})}>
                      <Button
                        color="primary"
                        disableElevation
                        className={templateID == 2 ? "login_btn color-white w-50percent" : "getstarted-btn w-50percent color-white"}
                      >
                        {t('Next')}
                        {/* {this.state.ButtonText} */}
                      </Button>
                    </Link>
                  </p>
                  <p className="text-center">
                  </p>
                </div>
              </Grid>
              {
                this.state.logovisible ? (
                  <Grid item xs={12} className="stoptblogodiv w-100">
                    <p className="text-center mb-0 powertext">
                      {/* <img className="oneimpactlogoimg imgmiddle" src={this.state.footerLogo} /> */}
                      <img className="oneimpactlogoimg imgmiddle hide" src={imgUrl.poweredby} />
                      Powered by Dure Technologies
                    </p>
                  </Grid>
                ) : ("")
              }
            </Grid>
          </div>
        </div>
      )


    );
  }
}

// export default Wecomemsgpage;
const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    templateID: getLsData('templateID') != null ? getLsData('templateID') : storeState.templateID,
    communityuid: storeState.communityId,
    langId: storeState.langId,
  };
};

export default connect(
  mapStateToProps,
  {}
)(withTranslation()(withRouter(Wecomemsgpage)));
