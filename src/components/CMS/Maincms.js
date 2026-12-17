import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { makeStyles } from '@material-ui/core/styles';
import { withTranslation } from "react-i18next";
import { useHistory, withRouter } from "react-router-dom";
import { connect } from "react-redux";
import AppBar from '@material-ui/core/AppBar';
import Tabs from '@material-ui/core/Tabs';
import SearchBar from "material-ui-search-bar";
import { removeSpacetoLowerCase } from "../../api/helper";
import * as _ from "lodash";
import { auth, db } from "../../service/firebase";
import Tab from '@material-ui/core/Tab';
import Typography from '@material-ui/core/Typography';
import Box from '@material-ui/core/Box';
import Grid from '@material-ui/core/Grid';
import imgUrl from '../../assets/images/imageUrl';
import ChevronRightIcon from '@material-ui/icons/ChevronRight';
import RemoveIcon from '@material-ui/icons/Remove';
import FavoriteBorderIcon from '@material-ui/icons/FavoriteBorder';
import FavoriteIcon from '@material-ui/icons/Favorite';
import ChatBubbleOutlineIcon from '@material-ui/icons/ChatBubbleOutline';
import { setLsData, getLsData, removeLsData } from "../../service/lsencryption";
import OffileDb from '../../config/pouchDB';
import Services from "../../api/api";
import { logError } from "../../helpers/auth";
import Loader from "../loaders/loader";

function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box p={0}>
          <Typography>{children}</Typography>
        </Box>
      )}
    </div>
  );
}

TabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.any.isRequired,
  value: PropTypes.any.isRequired,
};

function a11yProps(index) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}

const useStyles = makeStyles((theme) => ({
  root: {
    flexGrow: 1,
    backgroundColor: theme.palette.background.paper,
  },
}));

var activeTabIndex = 0
let lastCmsIndex = 0
function Maincms(props) {
  const classes = useStyles();
  let history = useHistory();
  const { t } = props;
  const [value, setValue] = React.useState(lastCmsIndex!=0 ? lastCmsIndex : 0);
  const [cmstabs, setcmstabs] = React.useState([])
  const [isLiked, setisLiked] = React.useState(false)
  const [yourfeed, setyourFeed] = React.useState(true)
  // const [islikedflag,setislikedflag] = React.useState(false)
  const [tablist, settablist] = React.useState([])
  const [finalarr, setfinalarr] = React.useState([])
  const [orignalList, setorignalList] = React.useState([])
  const [tabchild, settabchild] = React.useState([])
  const [number, setNumber] = useState(0);
  const [isLoading,setisLoading] = useState(true)
  const previousValue = useRef(null);
  useEffect(() => {
    var menuList = getLsData("menuList")
    var cmstabs = []
    menuList.map((menu) => {
      if (menu.path == "information") {
        menu.childs.map((submenu) => {
          if (submenu.visible && submenu.isactive) {
            cmstabs.push(submenu)
          }
        })
      }
      setcmstabs(cmstabs)
    })
    getTabList(cmstabs[value])
    getContentHierearchy(cmstabs[value]);
    console.log("tabs", cmstabs)
  }, [])

  useEffect(() => {
    previousValue.current = number;
  }, [number]);

  function onLikeUnlike(e, l) {
    console.log("content details>>", l)
    if (l.isLiked) {
      unlikeContent(l);
    } else {
      likeContent(l);
    }
    getTabList(cmstabs[value]);
    e.stopPropagation(true);
  }

  function likeContent(l) {
    console.log(tablist, tabchild)
    let user = auth().currentUser
    let params = {
      communityId: props?.communityuid,
      contentId: l.contentId,
      contentName: l.contentName,
      profileLink: "",
      isLiked: true,
      userId: getLsData("obj").userId,
      userName: "",
      languageId: props?.langId,
    };
    console.log("likeContentparams>>", params)
    Services.likeContent(params).then((res) => {
      try {
        if (res.data.status == 200) {
          setisLiked(true);
        }
      } catch (err) {
        console.log("err::", err)
        var errorObj = {
          component: 'Maincms',
          method: 'likeContent',
          error: err
        }
        logError(errorObj);
      }
    });
  }
  console.log("like val>>", isLiked)

  function unlikeContent(l) {
    let params = {
      communityId: props?.communityuid,
      contentId: l.contentId,
      contentName: l.contentName,
      isLiked: false,
      profileLink: "",
      userId: getLsData("obj").userId,
      userName: "",
      languageId: props?.langId,
    };
    console.log("unlikecontentparams>>", params)
    Services.unlikeContent(params).then((res) => {
      try {
        if (res.data.status == 200) {
          setisLiked(false);
        }
      } catch (err) {
        console.log("err::", err)
        var errorObj = {
          component: 'Maincms',
          method: 'unlikeContent',
          error: err
        }
        logError(errorObj);
      }
    });
  }

  function getContentHierearchy(parentObj) {
    if (navigator.onLine) {
      let params = {
        communityId: props?.communityuid,
        contentId: parentObj?.componentId,
        languageId: props?.langId,
      };
      let temparr = [];
      console.log("getContentHierearchy>>", params)
      Services.getContentHierearchy(params).then((res) => {
        try {
          if (res.data.status == 200) {
            console.log(res?.data?.data.childContents)
            res.data.data.childContents.map((obj) => {
              if (obj?.childContents != null) {
                temparr = [...temparr, ...obj.childContents];
              }
            })
            setfinalarr(temparr)
            settabchild(temparr)
            setorignalList(temparr)
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'Maincms',
            method: 'getContentHierearchy',
            error: err
          }
          logError(errorObj);
        }
      });
    }
  }

  function getTabList(content) {
    if(navigator.onLine){
      setisLoading(true)
      let params = {
        communityId: props?.communityuid,
        contentId: content?.componentId,
        languageId: props?.langId,
        roleId: getLsData("obj").roleId,
        userId: getLsData("obj").userId,
      };
      console.log(content, params)
      var index = activeTabIndex?activeTabIndex:0
      getContentHierearchy(content);
      Services.getRoleWiseContent(params, 'slowinternet').then((res) => {
        try {
          if (res.data.status == 200) {
            if (res?.data?.data.childs) {
              var dataobj = res?.data?.data.childs.filter(obj => obj.hasChild == true)
              settablist(dataobj)
              getTabChild(dataobj[index]?.contentId)
              setisLoading(false)
              OffileDb.setData('cmstablist' + content.componentId, dataobj)
            }
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'Maincms',
            method: 'getTabList',
            error: err
          }
          logError(errorObj);
        }
      });
    }else{
      var index = activeTabIndex?activeTabIndex:0
      OffileDb.getData('cmstablist'+content.componentId).then(function (result) {
        if (result && result?.status != 404) {
          console.log("databaseURL>>",result?.data)
          settablist(result?.data)
          getTabChild(result?.data[index]?.contentId)
        } 
      });
    }
  }

  function getTabChild(id) {

    if(navigator.onLine){
      settabchild([])
      setisLoading(true)
      let params = {
        communityId: props?.communityuid,
        contentId: id,
        languageId: props?.langId,
        roleId: getLsData("obj").roleId,
        userId: getLsData("obj").userId,
      };
      console.log(id, params)
      Services.getRoleWiseContent(params, 'slowinternet').then((res) => {
        try {
          if (res.data.status == 200) {
            if (res?.data?.data?.childs) {
              console.log("child", res?.data?.data)
              settabchild(res?.data?.data?.childs)
              setisLoading(false)
              OffileDb.setData('cmscontentlist'+id, res?.data?.data?.childs)
            }
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'Maincms',
            method: 'getTabChild',
            error: err
          }
          logError(errorObj);
        }
      });
    }else{
      OffileDb.getData('cmscontentlist'+id).then(function (result) {
        if (result && result?.status != 404) {
          console.log("databaseURL>>",result?.data)
          settabchild(result?.data)
          setisLoading(false)
        } 
      });
    }
  }

  const handleChange = (event, newValue) => {
    activeTabIndex=0
    lastCmsIndex = newValue
    setValue(newValue);
    getTabList(cmstabs[newValue])
  };

  function handleTabClick(newValue) {
    let ele = document.getElementById(newValue);
    let elem = document.getElementById(previousValue.current);
    // if (newValue == 0) {
    //   setyourFeed(true);
    //   setNumber(newValue)
    //   if (elem.className.includes("active")) {
    //     elem.classList.remove("active");
    //     elem.removeAttribute('disabled');
    //     ele.classList.add('active');
    //     ele.setAttribute('disabled', '');
    //   } else {
    //     elem.classList.add('active');
    //     elem.setAttribute('disabled', '');
    //     ele.classList.remove("active");
    //     ele.removeAttribute('disabled');
    //   }
    //   getTabList(cmstabs[value]);
    // } else {
      // setyourFeed(false);
      setNumber(newValue)
      if (ele.className.includes("active")) {
        ele.classList.remove("active");
        ele.removeAttribute('disabled');
        elem.classList.add('active');
        elem.setAttribute('disabled', '');
      } else {
        ele.classList.add('active');
        ele.setAttribute('disabled', '');
        elem.classList.remove("active");
        elem.removeAttribute('disabled');
      // }
      activeTabIndex = newValue;
      getTabChild(tablist[newValue].contentId)
    }
  }

  function handleContentClick(c) {
    var cmshistroy = getLsData('cmshistroy');
            console.log("cmshistory", cmshistroy, typeof cmshistroy, cmshistroy == [])
            cmshistroy != null ? cmshistroy.push({
              pathname: '/layout/information',
              state: "",
            }) : cmshistroy = [{
              pathname: '/layout/information',
              state: "",
            }]
            setLsData("cmshistroy", cmshistroy)
    setLsData("parentContentId", tablist[activeTabIndex]?.contentId ? tablist[activeTabIndex]?.contentId : 1)
    history.push({
      pathname: `/layout/infochild/${c.contentId}`,
      state: { content: c, parentdesc: tablist[activeTabIndex]?.contentList[0]?.shortDesc, parentname: tablist[activeTabIndex]?.contentName, parentid: tablist[activeTabIndex]?.contentId, siblings: tabchild.filter((t) => t.contentId != c.contentId) }
    });
  }

  function handleOnSearch(e) {
    try {
      let topicList = _.cloneDeep(orignalList);
      console.log("topiclist", topicList)
      let filtered = [];
      filtered = topicList.filter(function (str) {
        let finalstring = str?.contentList[0]?.description + str?.contentList[0]?.shortDesc + str?.contentName;
        console.log("description", str?.contentList[0]?.description)
        console.log("contentname", str?.contentName)
        console.log("finalstring", finalstring)
        return (
          (removeSpacetoLowerCase(finalstring)).indexOf(
            removeSpacetoLowerCase(e)
          ) !== -1
        );
      });
      console.log("filtered::", filtered);
      settabchild(filtered);
      setfinalarr(filtered)


      if (e && e.length == 0) {
        filtered = _.cloneDeep(orignalList);
      }
      setfinalarr(filtered)
      settabchild(filtered);
    } catch (err) {
      console.log(err)
      var errorObj = {
        component: 'Maincms',
        method: 'handleOnSearch',
        error: err
      }
      logError(errorObj);
    }
  };

  function cancelSearch(e) {
    setfinalarr(orignalList)
    settabchild(orignalList)
  }

  return (
    <>
    
    <div className="newgetinfopage">

      <Grid container spacing={2} className="gridcontainer">
        <div className="w-100 getstartedholder pt-0px">
          <Grid container spacing={2} className="gridcontainer">
            <Grid item xs={12} className="pt-0px pl-0px pr-0px">
              {/* <Getinfotabs></Getinfotabs> */}
              <div className={classes.root}>
                <AppBar position="static">
                  <Tabs value={value} onChange={handleChange} aria-label="simple tabs example">
                    {/* <Tab label="Get information" {...a11yProps(0)} /> */}
                    {/* <Tab label="Get to know your rights" {...a11yProps(1)} /> */}
                    {cmstabs.length > 0 && cmstabs.map((tabs, i) => {
                      return <Tab label={t(tabs.name)} {...a11yProps(i)} />
                    })}
                  </Tabs>
                </AppBar>
                {cmstabs.length > 0 && cmstabs.map((tabs, i) => {
                  return <TabPanel value={value} index={i} className="getinfotabsmaindiv">
                    <Grid container spacing={2} className="gridcontainer getaccesssection">
                      <Grid item xs={12}>
                        <div className="accesstaglinkholder">
                          {/* <a className="getaccesslinktag active" onClick={() => handleTabClick(0)} id={0} >{t("Your Feed")}</a> */}
                          {tablist.length > 0 && tablist.map((t, i) => {
                            return (
                            i == activeTabIndex ? (
                              <a className="getaccesslinktag active" id={i} onClick={() => handleTabClick(i)}>{t?.contentName}</a>
                            ) : (
                              <a className="getaccesslinktag" id={i} onClick={() => handleTabClick(i)}>{t?.contentName}</a>
                            ))
                          })}
                        </div>
                      </Grid>
                      <SearchBar
                        placeholder={t('Search')}
                        className="cmssearchbardiv"
                        onChange={(e) => handleOnSearch(e)}
                        onCancelSearch={(e) => cancelSearch(e)}
                      />
{isLoading ?
      <Loader isLoading={isLoading} />
      :
                      <div className="tabcontent">
                        {
                          tabchild ? (
                            tabchild && tabchild.map((l) => {
                              return <Grid container spacing={2} className="gridcontainer getstartedsection cms mt-15px getinfolistholder" onClick={() => handleContentClick(l)}>
                                <Grid item xs={4}>
                                  <p className="zero"> <img className="cmsimage" src={l?.contentList[0]?.logoURL ? l?.contentList[0]?.logoURL : imgUrl?.cmsplaceholder} /></p>
                                </Grid>
                                <Grid item xs={8} className="getinforightcolumn">
                                  <p className="getinfolisttitle">{l.contentName}</p>
                                  <p className="postshortdesc" dangerouslySetInnerHTML={{ __html: l?.contentList.length > 0 && l?.contentList[0]?.shortDesc != '' ? l?.contentList[0]?.shortDesc : l?.contentList[0]?.description }}/>
                                  <Grid container spacing={2} className="gridcontainer">
                                    {/* {
                                      l?.contentList[0]?.sourceLabel ? (
                                        <Grid item xs={4} className="tagdetailholder">
                                          <a className="sourcetext">{t("Source") + (": ") + l?.contentList[0]?.sourceLabel}</a>
                                          <RemoveIcon></RemoveIcon>
                                        </Grid>
                                      ) : ("")
                                    } */}

                                    <Grid item xs={12} className="sourcedetailholder">
                                      <Grid container spacing={2} className="gridcontainer">
                                        <Grid item xs={5} className="likesholder">
                                          {
                                            l.isLiked == true ? (
                                              <FavoriteIcon></FavoriteIcon>
                                            ) : (
                                              <FavoriteBorderIcon></FavoriteBorderIcon>
                                            )
                                          }
                                          <a className="liketext">{(l?.totalLikes ? l?.totalLikes : 0) + t(" Likes")}</a>
                                        </Grid>

                                        <Grid item xs={7} className="likesholder">
                                          <ChatBubbleOutlineIcon></ChatBubbleOutlineIcon>
                                          <a className="liketext">{(l?.totalComments ? l?.totalComments : 0) + t(" Comments")}</a>
                                        </Grid>
                                      </Grid>
                                    </Grid>
                                  </Grid>

                                </Grid>


                              </Grid>
                            })
                          ) : (
                            tabchild && tabchild.map((l) => {
                              return <Grid container spacing={2} className="gridcontainer getstartedsection cms mt-15px getinfolistholder" onClick={() => handleContentClick(l)}>
                                <Grid item xs={4}>
                                  <p className="zero"> <img className="cmsimage" src={l?.contentList[0]?.logoURL ? l?.contentList[0]?.logoURL : imgUrl?.cmsplaceholder} /></p>
                                </Grid>
                                <Grid item xs={8} className="getinforightcolumn">
                                  <p className="getinfolisttitle">{l.contentName}</p>
                                  <p className="postshortdesc" dangerouslySetInnerHTML={{ __html: l.contentList.length > 0 && l?.contentList[0]?.shortDesc != '' ? l?.contentList[0]?.shortDesc : l?.contentList[0]?.description }}/>
                                  <Grid container spacing={2} className="gridcontainer">
                                    {/* {
                                      l?.contentList[0]?.sourceLabel ? (
                                        <Grid item xs={4} className="tagdetailholder">
                                          <a className="sourcetext">{t("Source") + (": ") + l?.contentList[0]?.sourceLabel}</a>
                                          <RemoveIcon></RemoveIcon>
                                        </Grid>
                                      ) : ("")
                                    } */}

                                    <Grid item xs={12} className="sourcedetailholder">
                                      <Grid container spacing={2} className="gridcontainer">
                                        <Grid item xs={5} className="likesholder">
                                          {
                                            l.isLiked == true ? (
                                              <FavoriteIcon></FavoriteIcon>
                                            ) : (
                                              <FavoriteBorderIcon></FavoriteBorderIcon>
                                            )
                                          }
                                          <a className="liketext">{(l?.totalLikes ? l?.totalLikes : 0) + t(" Likes")}</a>
                                        </Grid>

                                        <Grid item xs={7} className="likesholder">
                                          <ChatBubbleOutlineIcon></ChatBubbleOutlineIcon>
                                          <a className="liketext">{(l?.totalComments ? l?.totalComments : 0) + t(" Comments")}</a>
                                        </Grid>
                                      </Grid>
                                    </Grid>
                                  </Grid>

                                </Grid>


                              </Grid>
                            })
                          )
                        }


                      </div>
                }
                    </Grid>
                  </TabPanel>
                })}
              </div>
            </Grid>
          </Grid>
        </div>
      </Grid>
    </div>
    </>
  

  );
}

const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    communityuid: storeState.communityId,
    langId: storeState.langId,
    selectedComponentObj: storeState.componentObj,
    selectedBottomComponentObj: storeState.bottomComponentObj,
    componentbgcolor: storeState.componentbgcolor
  };
};



const transMaincms = withTranslation()(Maincms);
export default connect(mapStateToProps, {})(transMaincms);
