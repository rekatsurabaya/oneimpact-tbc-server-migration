import React, { Component } from "react";
import { withTranslation} from "react-i18next";
import Grid from "@material-ui/core/Grid";
import Button from "@material-ui/core/Button";
import { connect } from "react-redux";
import { withRouter} from "react-router-dom";
import {withTheme } from "@material-ui/core/styles";
import ApiServices from "../../api/api";
import TextField from "@material-ui/core/TextField";
import swal from "sweetalert";
import { gaLogEvent, gaLogScreen } from "../../helpers/analytics";
import WifiOffIcon from '@material-ui/icons/WifiOff';
import { getLsData } from "../../service/lsencryption";
class ResetPass extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isLoading: true,
      userDetails: [],
      name: '',
      oldpassword: '',
      newpassword: '',
      confirmpassword: '',
      passwordVisibility1: false,
      passwordVisibility2: false,
      passwordVisibility3: false
    };
    this.handlesubmit = this.handlesubmit.bind(this)
    this.handleOldPassword = this.handleOldPassword.bind(this)
    this.handleNewPassword = this.handleNewPassword.bind(this)
    this.handleConfirmPassword = this.handleConfirmPassword.bind(this)
    this.syncOnlineData = this.syncOnlineData.bind(this);
    this.toggleVisibility = this.toggleVisibility.bind(this);
  }

  componentDidMount() {
    gaLogEvent("Settings User Pass Reset", '', '');
    gaLogScreen("ResetPassword");


  }

  syncOnlineData() {
    this.setState({})
    this.componentDidMount();
  }

  handleOldPassword(event) {
    // console.log(event)
    this.setState({
      oldpassword: event.target.value,
    });
  }

  handleNewPassword(event) {
    // console.log(event)
    this.setState({
      newpassword: event.target.value,
    });
  }

  handleConfirmPassword(event) {
    // console.log(event)
    this.setState({
      confirmpassword: event.target.value,
    });
  }

  handlesubmit() {
    const { t } = this.props;
    var that = this
    if (this.state.newpassword == this.state.confirmpassword) {
      var params = {
        communityId: this.props.communityuid,
        mobileRequest: true,
        newPassword: this.state.newpassword,
        oldPassword: this.state.oldpassword,
        userName: getLsData("useremail")
      }
      console.log("props",this.props,params)
      ApiServices.resetPassword(params).then((res) => {
        
        console.log("props",this.props,res)
        if (res.status == 200) {
          swal({
            title: t("Password reset successful"),
            icon: "info",
            button: t("Ok"),
          }).then(val => {
            console.log("props",this.props)
            that.props.history.push("/layout/userlogin");          
          })
        }
        else if(res.message=="Request failed with status code 400"){
          swal({
            title: t("Password same as previous password Please use a different password"),
            icon: "warning",
            button: t("Ok"),
          })
        }
        else {
          swal({
            title: t("Invalid Passwords"),
            icon: "warning",
            button: t("Ok"),
          })
        }
      })  
    } else {
      swal({
        title: t("Password mismatch"),
        icon: "warning",
        button: t("Ok"),
      })
    }
  }

  toggleVisibility(num) {
    if(num=="one"){
    this.setState({
      passwordVisibility1: !this.state.passwordVisibility1
    })
  }else if(num=="two"){
    this.setState({
      passwordVisibility2: !this.state.passwordVisibility2
    })
  }else{
    this.setState({
      passwordVisibility3: !this.state.passwordVisibility3
    })
  }
  }

  render() {
    const { t } = this.props;
    const { templateID } = this.props;
    return (
      <div className="gk-page getknowledgeable_page resetgridcontainer">
{/* 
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
        } */}
        {navigator.onLine == false ?
          (
            <div className="no-internet" onClick={this.syncOnlineData}>
              <div className="offline-icon"><WifiOffIcon /></div>
              <div className="offline-desc">{t("You are in offline mode")}</div>
            </div>
          ) : (
            // <form
            //   id="chat-profile"

            // >

              <Grid container spacing={3} className="gridcontainer">
                <Grid item xs={12} className="profileformholder password-wrap">

                  <TextField
                    id="standard-helperText"
                    label={t("Enter Old Password")}
                    type={this.state.passwordVisibility1 ? "text" : "password"}
                    onChange={this.handleOldPassword}
                  >
                  </TextField>
                  <Button className="toggle-pw-visibility"
                    id="toggle-pw-visibility"
                    onClick={()=>this.toggleVisibility("one")}
                    style={this.state.passwordVisibility1 ? {} : { textDecoration: "line-through" }}
                  >
                    👁
                  </Button>
                </Grid>
                <Grid item xs={12} className="profileformholder password-wrap">

                  <TextField
                    id="standard-helperText"
                    label={t("Enter New Password")}
                    type={this.state.passwordVisibility2 ? "text" : "password"}
                    onChange={this.handleNewPassword}
                  >
                  </TextField>
                  <Button className="toggle-pw-visibility"
                    id="toggle-pw-visibility"
                    onClick={()=>this.toggleVisibility("two")}
                    style={this.state.passwordVisibility2 ? {} : { textDecoration: "line-through" }}
                  >
                   👁
                  </Button>
                </Grid>
                <Grid item xs={12} className="profileformholder password-wrap">

                  <TextField
                    id="standard-helperText"
                    label={t("Confirm Password")}
                    type={this.state.passwordVisibility3 ? "text" : "password"}
                    onChange={this.handleConfirmPassword}
                  >
                  </TextField>
                  <Button className="toggle-pw-visibility"
                    id="toggle-pw-visibility"
                    onClick={()=>this.toggleVisibility("three")}
                    style={this.state.passwordVisibility3 ? {} : { textDecoration: "line-through" }}
                  >
                    👁
                  </Button>
                </Grid>
                <Grid item xs={12} className="profileformholder bgtransparent boxshadownone">
                  <div className="text-center">
                    <Button
                      type="submit"
                      variant="contained"
                      color="primary"
                      disableElevation
                      className="profilesubmitbtn"
                      onClick={()=>this.handlesubmit()}
                    >
                      {t('Reset password')}
                    </Button>
                  </div>
                </Grid>
              </Grid>
            // </form>
          )}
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

const transResetPass = withTranslation()(ResetPass);
const themeResetPass = withTheme(transResetPass);
const routeResetPass = withRouter(themeResetPass);
export default connect(mapStateToProps, {})(routeResetPass);