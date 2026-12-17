import React, { Component } from "react";
import { connect } from "react-redux";
import { withRouter } from "react-router-dom";
import ReactPlayer from "react-player";
import Grid from "@material-ui/core/Grid";
import {
  withStyles,
  makeStyles,
  withTheme,
} from "@material-ui/core/styles";
import Services from "../../api/api";
import { getLsData } from "../../service/lsencryption";
import { logError } from "../../helpers/auth";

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

class Champion extends Component {
  constructor(props) {
    super(props);
    this.state = {
      value: 0,
      list: [],
      orignalList: [],
      championObj: {},
    };
    this.handleClick = this.handleClick.bind(this);
    this.getChampionDetail = this.getChampionDetail.bind(this);
  }

  componentDidMount() {
    this.getChampionDetail(this.props.selectedComponentObj.new.id);
  }

  getChampionDetail(contentid) {
    console.log("getChampionDetail>>", contentid);
    // let params = {
    //   communityId: this.props.communityuid,
    //   contentId: contentid,
    //   languageId: this.props.langId,
    // };
    let params = {
      communityId: this.props.communityuid,
      contentId: contentid,
      languageId: this.props.langId,
      roleId: getLsData("obj").roleId,
      userId: getLsData("obj").userId,
    };

    Services.getRoleWiseContent(params,'slowinternet').then((res) => {
      try{
        if (res.data.status == 200) {
          if (res.data.data.childs) {
            this.setState({
              championObj: res.data.data.childs[5],
            });
          }
        }
      }catch(err){
        console.log("err::", err)
        var errorObj = {
          component: 'Champion',
          method: 'getChampionDetail',
          error: err
        }
        logError(errorObj);
      }
    });
  }
  handleClick(championObj, url) {
    console.log("KnowledgeList handleClick>>", url);
    this.props.history.push({
      pathname: "/layout/championdetail",
      state: { championObj: championObj, url: url },
    });
  }

  render() {
    console.log('champions>>>', this.state.championObj)
    if(Object.keys(this.state.championObj) && Object.keys(this.state.championObj).length == 0) {
      return null
    }
    
    return (
      <Grid container spacing={3} className="gridcontainer">
        {this.state.championObj &&
          this.state.championObj.contentList[0].infographics &&
          this.state.championObj.contentList[0].infographics.map((url) => {
            return (
              <>
                <Grid
                  item
                  xs={5}
                  className="zero championvidoholder"
                  onClick={() => this.handleClick(this.state.championObj, url)}
                >
                  <ReactPlayer
                    url={url}
                    width={130}
                    height={100}
                    light={true}
                    playIcon={<div></div>}
                    style={{ marginTop: "0px" }}
                  />
                </Grid>
                <Grid
                  item
                  xs={7}
                  className=" tbchamprightdiv"
                  onClick={() => this.handleClick(this.state.championObj, url)}
                >
                  <p className="zero tbchamptitle">
                    {this.state.championObj.contentName}
                  </p>
                  <p className="zero tbchampdesc">
                    Shares experience on TB drug side effect…
                  </p>
                  {/* <div className="infolinkcontainer text-left">
                    <Link onClick="">
                      <BookmarkBorderIcon />
                    </Link>
                    <Link onClick="">
                      <LinkIcon />
                    </Link>
                    <Link onClick="">
                      <ChatBubbleOutlineIcon />
                    </Link>
                    <Link onClick="">
                      <ThumbUpAltIcon />
                    </Link>
                  </div> */}
                </Grid>
              </>
            );
          })}
      </Grid>
    );
  }
}

const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    communityuid: storeState.communityId,
    langId: storeState.langId,
    selectedComponentObj: storeState.componentObj
  };
};

const ThemeChampion = withTheme(Champion);
const FinalThemeChampion = withStyles(useStyles)(ThemeChampion);
const routeChampion = withRouter(FinalThemeChampion);
export default connect(mapStateToProps, {})(routeChampion);
