import React from "react";
import { withTranslation, useTranslation } from "react-i18next";
import { connect } from "react-redux";
import { useHistory } from "react-router-dom";
import { makeStyles } from "@material-ui/core/styles";
import Grid from "@material-ui/core/Grid";
import LockOpenIcon from "@material-ui/icons/LockOpen";
import HourglassEmptyIcon from "@material-ui/icons/HourglassEmpty";
import CheckCircleIcon from "@material-ui/icons/CheckCircle";
import CancelIcon from "@material-ui/icons/Cancel";
import PermScanWifiIcon from "@material-ui/icons/PermScanWifi";
import { green, amber, grey } from "@material-ui/core/colors";
import { setLsData, getLsData, removeLsData } from "../../service/lsencryption";

//import "../../assets/css/customstyles.css";
import moment from "moment";

const useStyles = makeStyles((theme) => ({
  root: {
    width: "100%",
    maxWidth: "36ch",
    backgroundColor: theme.palette.background.paper,
  },
  inline: {
    display: "inline",
  },
}));

function ServicesList(props) {
  const classes = useStyles();
  let history = useHistory();
  const [t] = useTranslation();
  const { templateID } = props;
  console.log("props",props)
  var compcolor = getLsData('componentbgcolor')
  let finalscore = props.caseobj.scoreDetails && Object.values(props.caseobj.scoreDetails)[0] ? Object.values(props.caseobj.scoreDetails)[0] : "0";
  const isEmpty = props.caseobj.scoreDetails && Object.keys(props.caseobj.scoreDetails).length === 0;
  let colorStyles = templateID == 2 ? { color: compcolor } : {};
  // let [icon] = useState('')
  function handleClick() {
    // if (templateID == 1) {
    //   props.openBottomSheet(props.caseobj)
    // } else {
    history.push({
      pathname: "/layout/SurveyCasePreview",
      state: props.caseobj,
    });
    // }
  }

  let icon = <HourglassEmptyIcon />;
  if (props.casetype) {
    switch (props.casetype) {
      case "open":
        icon = <HourglassEmptyIcon style={{ color: amber[500] }} />;
        break;
      case "resolved":
        icon = <CheckCircleIcon style={{ color: green[500] }} />;
        break;
      case "declined":
        icon = <CancelIcon color="secondary" />;
        break;
      default:
        break;
    }
  }

  function formatTime(timestamp) {
    // const d = new Date(timestamp);
    // const time = `${d.getDate()}/${d.getMonth() + 1
    //   }/${d.getFullYear()} ${d.getHours()}:${d.getMinutes()}`;
    const time = moment(timestamp).format("lll");
    return time;
  }

  return (
  
    templateID == 1 ? (
      <Grid
      container
      spacing={2}
      className="gridcontainer getstartedsection mt-15px"
      onClick={handleClick}
    >
      <Grid
        item
        xs={9}
        className="getinforightcolumn d-flex justify-content-center"
      >
        <p className="caseidtitle">
          {" "}
          {t("Case ID") + ": " + props.caseobj.caseSetSurveyId}
        </p>
        <p className="casenametitle">{props.caseobj.surveyName}</p>
        <p className="casetimedetails">
          {t("Raised on") +
            ": " +
            (props.caseobj.offlineDate == undefined
              ? formatTime(props.caseobj.createdAt)
              : props.caseobj.offlineDate)}
        </p>
      </Grid>
      <Grid
        item
        xs={3}
        className="d-flex justify-content-center peerchatrightdiv"
      >
        <p className="casestatusactionbtn">
          <a>{t("View")}</a>
        </p>
        {/* <p className="zero">
          <span className="casestatus open">Open</span>
        </p> */}
      </Grid>
      {isEmpty ? (
        ""
      ) : (
        <Grid item xs={2} className="zero">
          <p className="zero  text-center responselisticon">{t("Score")}</p>
          <p className="zero  text-center responselisticon">{finalscore}</p>
        </Grid>
      )}
    </Grid>
    ) : (
      <Grid
      container
      spacing={3}
      className="gridcontainer chatuserlistdiv borderbottomgrey"
      onClick={handleClick}
    >
      <Grid item xs={2} className="zero">
        <p className="zero  text-center responselisticon">
          <LockOpenIcon style={colorStyles} />
        </p>
      </Grid>
      <Grid item xs={2} className="zero">
        <p className="zero  text-center responselisticon" style={colorStyles}>
          {props.caseobj.caseSetSurveyId}
        </p>
      </Grid>
      <Grid item xs={5} className="zero">
        <p className="zero  chatusername" style={colorStyles}>
          {props.caseobj.surveyName}
        </p>
        <p className="zero color-yellow chatdistance">
          {props.caseobj.offlineDate == undefined
            ? formatTime(props.caseobj.createdAt)
            : props.caseobj.offlineDate}
        </p>
      </Grid>
      {props.caseobj.offlineDate != undefined ? (
        <>
          <Grid item xs={2} className="zero">
            <p className="text-center unreadmsgicon reportmiddle">
              <span className="color-green display-flex">
                <PermScanWifiIcon></PermScanWifiIcon>
              </span>
            </p>
            <span className="case-status-label">offline</span>
          </Grid>
        </>
      ) : (
        ""
      )}
      {
        isEmpty ? "" : (
          <Grid item xs={2} className="zero">
            <p className="zero  text-center responselisticon">
              {t("Score")}
            </p>
            <p className="zero  text-center responselisticon">
              {
                finalscore
              }
            </p>
        </Grid>
        )
      }
    </Grid>
    )
  );
}

const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    templateID:
      getLsData("templateID") != null
        ? getLsData("templateID")
        : state.storeState.templateID,
    communityuid: storeState.communityId,
    langId: storeState.langId,
    componentbgcolor: storeState.componentbgcolor,
  };
};

const transServicesList = withTranslation()(ServicesList);
export default connect(mapStateToProps, {})(transServicesList);
