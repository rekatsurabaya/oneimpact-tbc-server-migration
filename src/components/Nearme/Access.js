import React, { Component } from "react";
import classnames from "classnames";

import Paper from "@material-ui/core/Paper";
import Grid from "@material-ui/core/Grid";
import Button from "@material-ui/core/Button";

import IconButton from "@material-ui/core/IconButton";
import MenuIcon from "@material-ui/icons/Menu";
import ArrowBackIosIcon from "@material-ui/icons/ArrowBackIos";
import HomeIcon from "@material-ui/icons/Home";
import AddIcon from "@material-ui/icons/Add";

//import "../../assets/css/customstyles.css";

import imgUrl from "../../assets/images/imageUrl.js";
import Accesstabs from "./Accesstabs.js";
import Services from "../../api/api";
import { withTranslation, Trans } from "react-i18next";
import { connect } from "react-redux";
import AiBot from "../../components/Ai/AiBot";
import { setLsData, getLsData, removeLsData } from "../../service/lsencryption";
import NewGetAccesspage from "../Template/NewGetAccesspage.js";

class Access extends Component {
  constructor(props) {
    super(props);

    this.state = {
      isLoading: false,
    };
  }
  componentDidMount() {
    let usageData = {
      'userId': getLsData("obj").userId,
      'module': 'Nearme',
      'communityId': this.props.communityuid
    }
    if (navigator.onLine) {
      Services.saveUsageData(usageData).then((data) => {
        try {
          console.log("UsageData", data);
        } catch (err) {
          console.log("err::", err)
        }
      });
    }
  }

  render() {
    return (
      <div className="gk-page">
        <div className="gridcontainer">
          <Grid container spacing={3} className="gridcontainer">
            <Grid item xs={12} className="gkdivcontent zero">
              {this.props.templateID == 2 ? <Accesstabs></Accesstabs> :
                <NewGetAccesspage></NewGetAccesspage>}
            </Grid>
          </Grid>
        </div>
        <div className="nearme-ai">
          {/* <AiBot /> */}
        </div>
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
    componentbgcolor: storeState.componentbgcolor
  };
};

let transAccess = withTranslation()(Access);
export default connect(mapStateToProps, {})(transAccess);
