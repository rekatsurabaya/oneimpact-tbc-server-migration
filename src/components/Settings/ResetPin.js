import React, { Component } from "react";
import { withTranslation} from "react-i18next";
import Grid from "@material-ui/core/Grid";
import Button from "@material-ui/core/Button";
import { connect } from "react-redux";
import { withRouter} from "react-router-dom";
import { withTheme } from "@material-ui/core/styles";
import { signInAnonymously } from "../../helpers/auth";
import { auth } from "../../service/firebase";
import ApiServices from "../../api/api";
import TextField from "@material-ui/core/TextField";
import Services from "../../api/api";
import swal from "sweetalert";
import OffileDb from '../../config/pouchDB';
import { getLsData, setLsData } from "../../service/lsencryption.js";
import { gaLogEvent, gaLogScreen } from "../../helpers/analytics";


class ResetPin extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isLoading: true,
      userDetails: [],
      name: '',
      password: '',
      passwordVisibility: false,
      pin: ''
    };
    this.handleChangeName = this.handleChangeName.bind(this);
    this.handleChangePassword = this.handleChangePassword.bind(this);
    this.handleChangePin = this.handleChangePin.bind(this);
    this.getUserDeatils = this.getUserDeatils.bind(this);
    this.toggleVisibility = this.toggleVisibility.bind(this);
  }

  componentDidMount() {
    gaLogEvent("Settings Reset Pin", '', '');
    gaLogScreen("ResetPin");

    OffileDb.setDatabase()
  }

  handleChangeName(event) {
    // console.log(event)
    this.setState({
      name: event.target.value,
    });
  }
  handleChangePin(event) {
    // console.log(event)
    this.setState({
      pin: event.target.value,
    });
  }
  handleChangePassword(event) {
    // console.log(event)
    this.setState({
      password: event.target.value,
    });
  }

  handleSubmit = (event) => {
    var self = this;
    event.preventDefault();
    const { t } = this.props;
    this.setState({ isLoading: true });

    var param = {
      "userName": getLsData('loggedinuser'),
      "password": getLsData('loggedinpass'),
      "pin": this.state.pin
    };

    console.log("login param:", param)

    if (param.userName != "" && param.password != "" && param.pin != "") {
      Services.ResetPin(param).then((res) => {
        try {
          if (res.data.status == 200) {
            // OffileDb.deleteDatabse();
            setTimeout(function () {
              // setLsData('tempuserobj', getLsData('obj'))
              // setLsData('adminobj', {
              //   roleId: res.data.data.roleId,
              //   roleType: res.data.data.masterRoleType.roleType,
              //   userId: res.data.data.userId,
              //   userType: res.data.data.userType,
              //   communityId: res.data.data.communityId
              // })
              // setLsData('obj', {
              //   roleId: res.data.data.roleId,
              //   roleType: res.data.data.masterRoleType.roleType,
              //   userId: res.data.data.userId,
              //   userType: res.data.data.userType,
              //   communityId: res.data.data.communityId
              // })
              // self.getUserDeatils(res.data.data.userId)
              // self.getUserDeatils(getLsData('obj').userId)
              setLsData('loggedinname', getLsData('loggedinuser'));
              self.props.history.push("/layout/loginPin");
            }, 500);
          }
        } catch (err) {
          console.log("Error::", err);
        }
      });
    } else {
      swal({
        title: t("Pins mismatch. Please enter correct pin"),
        icon: "warning",
        button: t("Ok"),
      })
    }

  };

  getUserDeatils(userId) {
    var param = {
      "communityId": this.props.communityuid,
      "userId": userId
    }
    ApiServices.getUserProfile(param).then((res) => {
      if (res.status == 200) {
        if(res.data.data.profile && res.data.data.profile.nickName){
          signInAnonymously().then((s) => {
            auth().onAuthStateChanged((user) => {
              if (user) {
                user.updateProfile({
                  displayName: res.data.data.profile.nickName,
                }).then(function (s) {
                    console.log("updateProfile res>>", s);
                  }).catch(function (error) {
                    console.log("updateProfile error>>", error);
                  });
              }
            });
          }).catch((err) => console.log("err>>>", err));
        }
      }
      this.props.history.push("/layout");
    });
  }

  toggleVisibility() {
    this.setState({
      passwordVisibility: !this.state.passwordVisibility
    })
  }

  render() {
    const { t } = this.props;
    const { templateID } = this.props;
    return (
      <div className="gk-page getknowledgeable_page">

        {
          templateID == 1 && (
            <div className="backgroundivholder">
              <div className="bgdiv1">
                <div className="welcometopcurve">
                  <svg data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
                    <path d="M600,112.77C268.63,112.77,0,65.52,0,7.23V120H1200V7.23C1200,65.52,931.37,112.77,600,112.77Z" className="shape-fill"></path>
                  </svg>
                </div>
              </div>
              <div className="bgdiv2"></div>

            </div>
          )
        }

        <form
          id="chat-profile"
          onSubmit={this.handleSubmit}
        >
          <Grid container spacing={3} className="gridcontainer">
            <Grid item xs={12} className="profileformholder bgcolorOfCard">
              <p className="chatusername">{t("Enter a new pin")}</p>
              <TextField
                id="standard-helperText"
                // label={t("Enter a new pin")}
                onChange={this.handleChangePin}
              />
            </Grid>
            <Grid item xs={12} className="profileformholder bgcolorOfCard">
            <p className="chatusername">{t("Re enter new pin")}</p>
              <TextField
                id="standard-helperText"
                // label={t("Re enter new pin")}
                onChange={this.handleChangeReEnterPin}
              />
            </Grid>
            <Grid item xs={12} className="profileformholder pinsubmitbtn">
              <div className="text-center">
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  disableElevation
                  className="profilesubmitbtn"
                >
                  {t('Login')}
                </Button>
              </div>
            </Grid>
          </Grid>
        </form>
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

const transResetPin = withTranslation()(ResetPin);
const themeResetPin = withTheme(transResetPin);
const routeResetPin = withRouter(themeResetPin);
export default connect(mapStateToProps, {})(routeResetPin);
